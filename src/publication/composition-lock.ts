import { z } from 'zod'
import { compareStrings } from './sort.js'
import { getPublishedMetahubSourceGraphIssues } from './source-lock-validation.js'
import { publishedMetahubSourceLockBaseSchema, uuidV7IdentifierSchema, type PublishedMetahubSourceLock } from './source-lock.js'

export const PUBLICATION_COMPOSITION_LOCK_SCHEMA_VERSION = 1 as const
export const PUBLICATION_COMPOSITION_ORDER_POLICY = 'connector-publication-topological-order-v1' as const
export const PUBLICATION_SOURCE_UPDATE_POLICIES = ['pinned', 'track'] as const
export const PUBLICATION_SOURCE_ACCESS_STATES = ['available', 'revoked', 'unavailable'] as const

const sortOrderSchema = z.number().int().min(Number.MIN_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER)

const connectorOriginSchema = z
  .object({
    kind: z.literal('connector'),
    connectorId: uuidV7IdentifierSchema,
    linkId: uuidV7IdentifierSchema,
    connectorSortOrder: sortOrderSchema,
    publicationSortOrder: sortOrderSchema
  })
  .strict()

const dependencyOriginSchema = z.object({ kind: z.literal('dependency') }).strict()

export const publicationCompositionSourceSchema = publishedMetahubSourceLockBaseSchema
  .extend({
    origin: z.discriminatedUnion('kind', [connectorOriginSchema, dependencyOriginSchema]),
    accessState: z.enum(PUBLICATION_SOURCE_ACCESS_STATES),
    updatePolicy: z.enum(PUBLICATION_SOURCE_UPDATE_POLICIES)
  })
  .strict()
  .superRefine((source, context) => {
    const dependencyIds = new Set<string>()
    source.dependencies.forEach((dependency, index) => {
      if (dependencyIds.has(dependency.sourceId)) {
        context.addIssue({ code: 'custom', path: ['dependencies', index, 'sourceId'], message: 'Source dependencies must be unique' })
      }
      dependencyIds.add(dependency.sourceId)
    })
  })

export const publicationCompositionLockSchema = z
  .object({
    schemaVersion: z.literal(PUBLICATION_COMPOSITION_LOCK_SCHEMA_VERSION),
    orderPolicy: z.literal(PUBLICATION_COMPOSITION_ORDER_POLICY),
    sources: z.array(publicationCompositionSourceSchema).max(1_000),
    defaultLayoutSourceLinkId: uuidV7IdentifierSchema.nullable()
  })
  .strict()
  .superRefine((lock, context) => {
    const directSources = lock.sources.filter((source) => source.origin.kind === 'connector')
    if (lock.sources.length > 0 && directSources.length === 0) {
      context.addIssue({ code: 'custom', path: ['sources'], message: 'A non-empty composition must include a connector-linked source' })
    }

    const linkIds = new Set<string>()
    const connectorPublicationIds = new Set<string>()
    const publicationIds = new Set<string>()
    directSources.forEach((source) => {
      if (source.origin.kind !== 'connector') return
      const index = lock.sources.indexOf(source)
      if (linkIds.has(source.origin.linkId)) {
        context.addIssue({
          code: 'custom',
          path: ['sources', index, 'origin', 'linkId'],
          message: 'Publication link IDs must be unique'
        })
      }
      linkIds.add(source.origin.linkId)

      const connectorPublicationKey = `${source.origin.connectorId}\u0000${source.publicationId}`
      if (connectorPublicationIds.has(connectorPublicationKey)) {
        context.addIssue({
          code: 'custom',
          path: ['sources', index],
          message: 'A connector cannot link the same publication more than once'
        })
      }
      connectorPublicationIds.add(connectorPublicationKey)

      if (publicationIds.has(source.publicationId)) {
        context.addIssue({
          code: 'custom',
          path: ['sources', index, 'publicationId'],
          message: 'Publication IDs must be unique within a composition'
        })
      }
      publicationIds.add(source.publicationId)
    })

    if (lock.defaultLayoutSourceLinkId !== null && !linkIds.has(lock.defaultLayoutSourceLinkId)) {
      context.addIssue({
        code: 'custom',
        path: ['defaultLayoutSourceLinkId'],
        message: 'The default layout source must be a connector-linked source in the composition lock'
      })
    }

    const rootSourceIds = directSources.map((source) => source.sourceId)
    for (const issue of getPublishedMetahubSourceGraphIssues(lock.sources as PublishedMetahubSourceLock[], rootSourceIds)) {
      context.addIssue({ code: 'custom', path: issue.path, message: issue.message })
    }
  })

export type PublicationCompositionSource = z.infer<typeof publicationCompositionSourceSchema>
export type PublicationCompositionLock = z.infer<typeof publicationCompositionLockSchema>

const compareSourcePreference = (left: PublicationCompositionSource, right: PublicationCompositionSource): number => {
  if (left.origin.kind === 'connector' && right.origin.kind !== 'connector') return -1
  if (left.origin.kind !== 'connector' && right.origin.kind === 'connector') return 1
  if (left.origin.kind === 'connector' && right.origin.kind === 'connector') {
    return (
      left.origin.connectorSortOrder - right.origin.connectorSortOrder ||
      compareStrings(left.origin.connectorId, right.origin.connectorId) ||
      left.origin.publicationSortOrder - right.origin.publicationSortOrder ||
      compareStrings(left.origin.linkId, right.origin.linkId)
    )
  }
  return compareStrings(left.namespace, right.namespace) || compareStrings(left.sourceId, right.sourceId)
}

const sortSourcesTopologically = (sources: readonly PublicationCompositionSource[]): PublicationCompositionSource[] => {
  const sourceById = new Map(sources.map((source) => [source.sourceId, source]))
  const pendingDependencyCount = new Map(sources.map((source) => [source.sourceId, source.dependencies.length]))
  const dependents = new Map<string, string[]>()

  sources.forEach((source) => {
    source.dependencies.forEach((dependency) => {
      const parentIds = dependents.get(dependency.sourceId) ?? []
      parentIds.push(source.sourceId)
      dependents.set(dependency.sourceId, parentIds)
    })
  })

  const ready = sources.filter((source) => pendingDependencyCount.get(source.sourceId) === 0).sort(compareSourcePreference)
  const sorted: PublicationCompositionSource[] = []

  while (ready.length > 0) {
    const source = ready.shift()
    if (!source) continue
    sorted.push(source)

    for (const parentId of dependents.get(source.sourceId) ?? []) {
      const remaining = (pendingDependencyCount.get(parentId) ?? 0) - 1
      pendingDependencyCount.set(parentId, remaining)
      if (remaining === 0) {
        const parent = sourceById.get(parentId)
        if (parent) {
          ready.push(parent)
          ready.sort(compareSourcePreference)
        }
      }
    }
  }

  return sorted.map((source) => ({
    ...source,
    dependencies: [...source.dependencies].sort(
      (left, right) => compareStrings(left.namespace, right.namespace) || compareStrings(left.sourceId, right.sourceId)
    )
  }))
}

/** Validates and serializes a complete source graph in deterministic dependency-first order. */
export const normalizePublicationCompositionLock = (input: unknown): PublicationCompositionLock => {
  const lock = publicationCompositionLockSchema.parse(input)
  return { ...lock, sources: sortSourcesTopologically(lock.sources) }
}
