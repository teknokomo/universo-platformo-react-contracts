import { z } from 'zod'
import { compareStrings } from './sort.js'
import { getPublishedMetahubSourceGraphIssues } from './source-lock-validation.js'

export const PUBLISHED_SOURCE_LOCK_SCHEMA_VERSION = 1 as const
export const PUBLISHED_METAHUB_SOURCE_GRAPH_LOCK_SCHEMA_VERSION = 1 as const

const gitRevisionSchema = z.string().regex(/^[a-f0-9]{40}(?![\s\S])/)
const sha256DigestSchema = z.string().regex(/^[a-f0-9]{64}(?![\s\S])/)
const CANONICAL_UUID_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u
const UUID_V7_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u

export const uuidV7IdentifierSchema = z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 identifier')
const canonicalUuidIdentifierSchema = z.string().regex(CANONICAL_UUID_PATTERN, 'Expected a canonical UUID identifier')

export const publishedMetahubNamespaceSchema = z
  .string()
  .min(1)
  .max(96)
  .regex(/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*(?![\s\S])/u, 'Expected a canonical lowercase source namespace')

export const publishedMetahubOwnerSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('user'), id: canonicalUuidIdentifierSchema }).strict(),
  z.object({ kind: z.literal('workspace'), id: uuidV7IdentifierSchema }).strict(),
  z.object({ kind: z.literal('organization'), id: uuidV7IdentifierSchema }).strict(),
  z.object({ kind: z.literal('platform'), id: uuidV7IdentifierSchema }).strict()
])

export const publishedMetahubDependencyLockSchema = z
  .object({
    sourceId: uuidV7IdentifierSchema,
    namespace: publishedMetahubNamespaceSchema,
    sourceMetahubId: uuidV7IdentifierSchema,
    publicationId: uuidV7IdentifierSchema,
    publicationVersionId: uuidV7IdentifierSchema,
    snapshotHash: sha256DigestSchema,
    required: z.boolean()
  })
  .strict()

/** Immutable identity and exact content revision for one published metahub source. */
export const publishedMetahubSourceLockBaseSchema = z
  .object({
    sourceId: uuidV7IdentifierSchema,
    namespace: publishedMetahubNamespaceSchema,
    owner: publishedMetahubOwnerSchema,
    sourceMetahubId: uuidV7IdentifierSchema,
    publicationId: uuidV7IdentifierSchema,
    publicationVersionId: uuidV7IdentifierSchema,
    snapshotHash: sha256DigestSchema,
    dependencies: z.array(publishedMetahubDependencyLockSchema).max(1_000)
  })
  .strict()

export const publishedMetahubSourceLockSchema = publishedMetahubSourceLockBaseSchema.superRefine((source, context) => {
  const dependencyIds = new Set<string>()

  source.dependencies.forEach((dependency, index) => {
    if (dependency.sourceId === source.sourceId) {
      context.addIssue({ code: 'custom', path: ['dependencies', index, 'sourceId'], message: 'A source cannot depend on itself' })
    }
    if (dependencyIds.has(dependency.sourceId)) {
      context.addIssue({ code: 'custom', path: ['dependencies', index, 'sourceId'], message: 'Source dependencies must be unique' })
    }
    dependencyIds.add(dependency.sourceId)
  })
})

export const publishedMetahubSourceGraphLockSchema = z
  .object({
    schemaVersion: z.literal(PUBLISHED_METAHUB_SOURCE_GRAPH_LOCK_SCHEMA_VERSION),
    rootSourceIds: z.array(uuidV7IdentifierSchema).min(1).max(1_000),
    sources: z.array(publishedMetahubSourceLockSchema).min(1).max(1_000)
  })
  .strict()
  .superRefine((graph, context) => {
    for (const issue of getPublishedMetahubSourceGraphIssues(graph.sources, graph.rootSourceIds)) {
      context.addIssue({ code: 'custom', path: issue.path, message: issue.message })
    }

    const rootIds = new Set<string>()
    graph.rootSourceIds.forEach((sourceId, index) => {
      if (rootIds.has(sourceId)) {
        context.addIssue({ code: 'custom', path: ['rootSourceIds', index], message: 'Root source IDs must be unique' })
      }
      rootIds.add(sourceId)
    })
  })

export type PublishedMetahubOwner = z.infer<typeof publishedMetahubOwnerSchema>
export type PublishedMetahubDependencyLock = z.infer<typeof publishedMetahubDependencyLockSchema>
export type PublishedMetahubSourceLock = z.infer<typeof publishedMetahubSourceLockSchema>
export type PublishedMetahubSourceGraphLock = z.infer<typeof publishedMetahubSourceGraphLockSchema>

const hasControlCharacters = (value: string): boolean => {
  for (const character of value) {
    const codePoint = character.codePointAt(0)
    if (codePoint != null && (codePoint <= 0x1f || codePoint === 0x7f)) return true
  }
  return false
}

const sourceIdSchema = z
  .string()
  .min(1)
  .max(160)
  .refine(
    (sourceId) => sourceId === sourceId.trim() && !hasControlCharacters(sourceId),
    'Expected a non-empty source identifier without surrounding whitespace or control characters'
  )

const isSafeRelativeSourcePath = (path: string): boolean => {
  if (
    path !== path.normalize('NFC') ||
    path.startsWith('/') ||
    path.includes('\\') ||
    path.includes(':') ||
    hasControlCharacters(path) ||
    /[?#%]/.test(path)
  ) {
    return false
  }

  return path.split('/').every((segment) => segment.length > 0 && segment !== '.' && segment !== '..' && segment === segment.trim())
}

/** Canonical POSIX-relative path for a file included in a published source lock. */
export const publishedSourcePathSchema = z.string().min(1).max(512).refine(isSafeRelativeSourcePath, {
  message: 'Expected a safe, canonical relative source path'
})

export const publishedSourceFileLockSchema = z
  .object({
    path: publishedSourcePathSchema,
    sha256: sha256DigestSchema
  })
  .strict()

export const publishedSourceReferenceLockSchema = z
  .object({
    sourceId: sourceIdSchema,
    revision: gitRevisionSchema,
    files: z.array(publishedSourceFileLockSchema).min(1).max(10_000)
  })
  .strict()
  .superRefine((source, context) => {
    const paths = new Set<string>()

    source.files.forEach((file, index) => {
      if (paths.has(file.path)) {
        context.addIssue({
          code: 'custom',
          path: ['files', index, 'path'],
          message: 'Source file paths must be unique'
        })
      }
      paths.add(file.path)
    })
  })

export const publishedSourceLockSchema = z
  .object({
    schemaVersion: z.literal(PUBLISHED_SOURCE_LOCK_SCHEMA_VERSION),
    sources: z.array(publishedSourceReferenceLockSchema).min(1).max(1_000)
  })
  .strict()
  .superRefine((lock, context) => {
    const sourceIds = new Set<string>()

    lock.sources.forEach((source, index) => {
      if (sourceIds.has(source.sourceId)) {
        context.addIssue({
          code: 'custom',
          path: ['sources', index, 'sourceId'],
          message: 'Source identifiers must be unique within a lock'
        })
      }
      sourceIds.add(source.sourceId)
    })
  })

export type PublishedSourceFileLock = z.infer<typeof publishedSourceFileLockSchema>
export type PublishedSourceReferenceLock = z.infer<typeof publishedSourceReferenceLockSchema>
export type PublishedSourceLock = z.infer<typeof publishedSourceLockSchema>

/** Validates a source lock and sorts its collections for reproducible serialization. */
export const normalizePublishedSourceLock = (input: unknown): PublishedSourceLock => {
  const lock = publishedSourceLockSchema.parse(input)

  return {
    ...lock,
    sources: lock.sources
      .map((source) => ({
        ...source,
        files: [...source.files].sort((left, right) => compareStrings(left.path, right.path))
      }))
      .sort((left, right) => compareStrings(left.sourceId, right.sourceId))
  }
}
