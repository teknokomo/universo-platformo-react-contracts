import { z } from 'zod'
import { uuidV7IdentifierSchema, publishedMetahubSourceGraphLockSchema } from '../publication/source-lock.js'

export const METAHUB_SOURCE_RELATIONSHIP_MODES = ['linked', 'copy', 'fork'] as const
export const METAHUB_SOURCE_MERGE_POLICIES = ['detached', 'explicit-preview-merge-only'] as const

export const metahubIdentityRemapSchema = z
  .object({
    from: uuidV7IdentifierSchema,
    to: uuidV7IdentifierSchema
  })
  .strict()

const identityMapSchema = z
  .array(metahubIdentityRemapSchema)
  .min(1)
  .max(100_000)
  .superRefine((identityMap, context) => {
    const sourceIds = new Set<string>()
    const targetIds = new Set<string>()

    identityMap.forEach((mapping, index) => {
      if (mapping.from === mapping.to) {
        context.addIssue({ code: 'custom', path: [index], message: 'Copied source identities must be remapped to new UUID v7 values' })
      }
      if (sourceIds.has(mapping.from)) {
        context.addIssue({ code: 'custom', path: [index, 'from'], message: 'Source identities must be unique in an identity map' })
      }
      if (targetIds.has(mapping.to)) {
        context.addIssue({ code: 'custom', path: [index, 'to'], message: 'Target identities must be unique in an identity map' })
      }
      sourceIds.add(mapping.from)
      targetIds.add(mapping.to)
    })

    identityMap.forEach((mapping, index) => {
      if (sourceIds.has(mapping.to)) {
        context.addIssue({
          code: 'custom',
          path: [index, 'to'],
          message: 'Target identities must be fresh and must not reuse a source identity'
        })
      }
    })
  })

const linkedMetahubSourceSchema = z
  .object({
    mode: z.literal('linked'),
    connectorId: uuidV7IdentifierSchema,
    linkId: uuidV7IdentifierSchema,
    sourceGraph: publishedMetahubSourceGraphLockSchema,
    updatePolicy: z.enum(['pinned', 'track']),
    sourceMutation: z.literal('read-only')
  })
  .strict()

const copiedMetahubSourceSchema = z
  .object({
    mode: z.literal('copy'),
    targetMetahubId: uuidV7IdentifierSchema,
    sourceGraph: publishedMetahubSourceGraphLockSchema,
    identityMap: identityMapSchema,
    sourceMutation: z.literal('read-only'),
    upstreamUpdates: z.literal('detached')
  })
  .strict()

const forkedMetahubSourceSchema = z
  .object({
    mode: z.literal('fork'),
    targetMetahubId: uuidV7IdentifierSchema,
    sourceGraph: publishedMetahubSourceGraphLockSchema,
    identityMap: identityMapSchema,
    sourceMutation: z.literal('read-only'),
    upstreamUpdates: z.literal('explicit-preview-merge-only')
  })
  .strict()

export const metahubSourceRelationshipSchema = z
  .discriminatedUnion('mode', [linkedMetahubSourceSchema, copiedMetahubSourceSchema, forkedMetahubSourceSchema])
  .superRefine((relationship, context) => {
    if (relationship.sourceGraph.rootSourceIds.length !== 1) {
      context.addIssue({
        code: 'custom',
        path: ['sourceGraph', 'rootSourceIds'],
        message: 'A source relationship must identify exactly one root source'
      })
      return
    }

    if (relationship.mode === 'linked') return

    const rootSourceId = relationship.sourceGraph.rootSourceIds[0]
    const rootSource = relationship.sourceGraph.sources.find((source) => source.sourceId === rootSourceId)
    if (!rootSource) return

    const mappingsBySourceId = new Map(relationship.identityMap.map((mapping) => [mapping.from, mapping.to]))
    relationship.sourceGraph.sources.forEach((source, index) => {
      if (!mappingsBySourceId.has(source.sourceMetahubId)) {
        context.addIssue({
          code: 'custom',
          path: ['identityMap'],
          message: `The source metahub identity at sourceGraph.sources[${index}] must be remapped`
        })
      }
    })

    if (mappingsBySourceId.get(rootSource.sourceMetahubId) !== relationship.targetMetahubId) {
      context.addIssue({
        code: 'custom',
        path: ['identityMap'],
        message: 'The root source metahub identity must map to targetMetahubId'
      })
    }
  })

export type MetahubIdentityRemap = z.infer<typeof metahubIdentityRemapSchema>
export type MetahubSourceRelationship = z.infer<typeof metahubSourceRelationshipSchema>
