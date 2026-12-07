import { describe, expect, it } from 'vitest'
import { metahubSourceRelationshipSchema } from '@teknokomo/platformo-react-contracts'

const uuidV7 = (value: number): string => `018f12ab-1234-7abc-9abc-${value.toString(16).padStart(12, '0')}`
const digest = (value: number): string => value.toString(16).padStart(64, '0')

const source = {
  sourceId: uuidV7(1),
  namespace: 'world',
  owner: { kind: 'workspace' as const, id: uuidV7(2) },
  sourceMetahubId: uuidV7(3),
  publicationId: uuidV7(4),
  publicationVersionId: uuidV7(5),
  snapshotHash: digest(1),
  dependencies: []
}

const sourceGraph = {
  schemaVersion: 1,
  rootSourceIds: [source.sourceId],
  sources: [source]
}

const dependencySource = {
  sourceId: uuidV7(12),
  namespace: 'shared.types',
  owner: { kind: 'workspace' as const, id: uuidV7(13) },
  sourceMetahubId: uuidV7(14),
  publicationId: uuidV7(15),
  publicationVersionId: uuidV7(16),
  snapshotHash: digest(2),
  dependencies: []
}

const multiSourceGraph = {
  schemaVersion: 1,
  rootSourceIds: [source.sourceId],
  sources: [
    {
      ...source,
      dependencies: [
        {
          sourceId: dependencySource.sourceId,
          namespace: dependencySource.namespace,
          sourceMetahubId: dependencySource.sourceMetahubId,
          publicationId: dependencySource.publicationId,
          publicationVersionId: dependencySource.publicationVersionId,
          snapshotHash: dependencySource.snapshotHash,
          required: true
        }
      ]
    },
    dependencySource
  ]
}

describe('metahub source relationship semantics', () => {
  it('models a read-only linked source with an exact pin and optional tracking policy', () => {
    const relationship = {
      mode: 'linked' as const,
      connectorId: uuidV7(6),
      linkId: uuidV7(7),
      sourceGraph,
      updatePolicy: 'track' as const,
      sourceMutation: 'read-only' as const
    }

    expect(metahubSourceRelationshipSchema.parse(relationship)).toEqual(relationship)
  })

  it.each([
    ['copy', 'detached'],
    ['fork', 'explicit-preview-merge-only']
  ] as const)('requires fresh UUID v7 identities and provenance for %s', (mode, upstreamUpdates) => {
    const targetMetahubId = uuidV7(8)
    const relationship = {
      mode,
      targetMetahubId,
      sourceGraph,
      identityMap: [{ from: source.sourceMetahubId, to: targetMetahubId }],
      sourceMutation: 'read-only',
      upstreamUpdates
    }

    expect(metahubSourceRelationshipSchema.parse(relationship)).toEqual(relationship)
  })

  it('rejects preserved IDs, incomplete root remaps, ambiguous maps, and unknown authority fields', () => {
    const base = {
      mode: 'fork' as const,
      targetMetahubId: uuidV7(8),
      sourceGraph,
      identityMap: [{ from: source.sourceMetahubId, to: uuidV7(8) }],
      sourceMutation: 'read-only' as const,
      upstreamUpdates: 'explicit-preview-merge-only' as const
    }

    expect(
      metahubSourceRelationshipSchema.safeParse({
        ...base,
        identityMap: [{ from: source.sourceMetahubId, to: source.sourceMetahubId }]
      }).success
    ).toBe(false)
    expect(metahubSourceRelationshipSchema.safeParse({ ...base, targetMetahubId: uuidV7(9) }).success).toBe(false)
    expect(
      metahubSourceRelationshipSchema.safeParse({
        ...base,
        identityMap: [base.identityMap[0]!, { from: uuidV7(10), to: base.identityMap[0]!.to }]
      }).success
    ).toBe(false)
    expect(metahubSourceRelationshipSchema.safeParse({ ...base, workspaceId: uuidV7(11) }).success).toBe(false)
  })

  it('requires fresh identity mappings for each metahub in a multi-source copy or fork', () => {
    const complete = {
      mode: 'copy' as const,
      targetMetahubId: uuidV7(20),
      sourceGraph: multiSourceGraph,
      identityMap: [
        { from: source.sourceMetahubId, to: uuidV7(20) },
        { from: dependencySource.sourceMetahubId, to: uuidV7(21) }
      ],
      sourceMutation: 'read-only' as const,
      upstreamUpdates: 'detached' as const
    }

    expect(metahubSourceRelationshipSchema.parse(complete)).toEqual(complete)
    expect(metahubSourceRelationshipSchema.safeParse({ ...complete, identityMap: [complete.identityMap[0]] }).success).toBe(false)
    expect(
      metahubSourceRelationshipSchema.safeParse({
        ...complete,
        identityMap: [complete.identityMap[0], { from: uuidV7(22), to: source.sourceMetahubId }]
      }).success
    ).toBe(false)
  })
})
