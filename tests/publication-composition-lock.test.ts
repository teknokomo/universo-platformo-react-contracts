import { describe, expect, it } from 'vitest'
import {
  normalizePublicationCompositionLock,
  publicationCompositionLockSchema,
  type PublicationCompositionLock,
  type PublicationCompositionSource
} from '@teknokomo/platformo-react-contracts'

const uuidV7 = (value: number): string => `018f12ab-1234-7abc-9abc-${value.toString(16).padStart(12, '0')}`
const digest = (value: number): string => value.toString(16).padStart(64, '0')

const createSource = (
  value: number,
  namespace: string,
  origin: PublicationCompositionSource['origin'],
  dependencies: PublicationCompositionSource['dependencies'] = []
): PublicationCompositionSource => ({
  sourceId: uuidV7(100 + value),
  namespace,
  owner: { kind: 'workspace', id: uuidV7(200 + value) },
  sourceMetahubId: uuidV7(300 + value),
  publicationId: uuidV7(400 + value),
  publicationVersionId: uuidV7(500 + value),
  snapshotHash: digest(value),
  dependencies,
  origin,
  accessState: 'available',
  updatePolicy: value === 2 ? 'track' : 'pinned'
})

const dependencyLock = (source: PublicationCompositionSource, required = true) => ({
  sourceId: source.sourceId,
  namespace: source.namespace,
  sourceMetahubId: source.sourceMetahubId,
  publicationId: source.publicationId,
  publicationVersionId: source.publicationVersionId,
  snapshotHash: source.snapshotHash,
  required
})

const shared = createSource(5, 'shared.common', { kind: 'dependency' })
const transitive = createSource(4, 'shared.types', { kind: 'dependency' }, [dependencyLock(shared)])
const sourceA = createSource(
  1,
  'world',
  { kind: 'connector', connectorId: uuidV7(601), linkId: uuidV7(701), connectorSortOrder: 0, publicationSortOrder: 0 },
  [dependencyLock(transitive)]
)
const sourceB = createSource(
  2,
  'inventory',
  { kind: 'connector', connectorId: uuidV7(602), linkId: uuidV7(702), connectorSortOrder: 1, publicationSortOrder: 0 },
  [dependencyLock(shared)]
)
const sourceC = createSource(
  3,
  'missions',
  { kind: 'connector', connectorId: uuidV7(603), linkId: uuidV7(703), connectorSortOrder: 2, publicationSortOrder: 0 },
  [dependencyLock(shared)]
)

const lock: PublicationCompositionLock = {
  schemaVersion: 1,
  orderPolicy: 'connector-publication-topological-order-v1',
  sources: [sourceA, sourceB, sourceC, transitive, shared],
  defaultLayoutSourceLinkId: uuidV7(701)
}

describe('publication composition lock', () => {
  it('locks a deterministic multi-source graph with transitive and shared dependencies', () => {
    expect(publicationCompositionLockSchema.parse(lock)).toEqual(lock)

    const reversed = { ...lock, sources: [...lock.sources].reverse() }
    const normalized = normalizePublicationCompositionLock(lock)
    const normalizedReversed = normalizePublicationCompositionLock(reversed)

    expect(normalized).toEqual(normalizedReversed)
    expect(normalized.sources.map((source) => source.sourceId)).toEqual([
      shared.sourceId,
      sourceB.sourceId,
      sourceC.sourceId,
      transitive.sourceId,
      sourceA.sourceId
    ])
    expect(normalized.sources.find((source) => source.sourceId === sourceA.sourceId)?.dependencies[0]?.sourceId).toBe(transitive.sourceId)
    expect(lock.sources).toEqual([sourceA, sourceB, sourceC, transitive, shared])
  })

  it('accepts an explicit empty lock for an independent application', () => {
    expect(
      publicationCompositionLockSchema.parse({
        schemaVersion: 1,
        orderPolicy: 'connector-publication-topological-order-v1',
        sources: [],
        defaultLayoutSourceLinkId: null
      }).sources
    ).toEqual([])
  })

  it('rejects duplicate source identities, ambiguous namespaces, and unresolved layout links', () => {
    expect(
      publicationCompositionLockSchema.safeParse({ ...lock, sources: [sourceA, { ...sourceB, sourceId: sourceA.sourceId }] }).success
    ).toBe(false)
    expect(
      publicationCompositionLockSchema.safeParse({ ...lock, sources: [sourceA, { ...sourceB, namespace: sourceA.namespace }] }).success
    ).toBe(false)
    expect(publicationCompositionLockSchema.safeParse({ ...lock, defaultLayoutSourceLinkId: uuidV7(999) }).success).toBe(false)
  })

  it('rejects incomplete dependency closure, mismatched hashes, and cycles', () => {
    expect(
      publicationCompositionLockSchema.safeParse({
        ...lock,
        sources: [sourceA, sourceB, sourceC, transitive]
      }).success
    ).toBe(false)
    expect(
      publicationCompositionLockSchema.safeParse({
        ...lock,
        sources: [
          sourceA,
          sourceB,
          sourceC,
          { ...transitive, dependencies: [{ ...dependencyLock(shared), snapshotHash: digest(44) }] },
          shared
        ]
      }).success
    ).toBe(false)

    const cyclicShared = { ...shared, dependencies: [dependencyLock(sourceA)] }
    expect(
      publicationCompositionLockSchema.safeParse({ ...lock, sources: [sourceA, sourceB, sourceC, transitive, cyclicShared] }).success
    ).toBe(false)
  })

  it('rejects floating revisions, malformed hashes, non-UUID v7 identities, and unknown fields', () => {
    expect(
      publicationCompositionLockSchema.safeParse({
        ...lock,
        sources: [{ ...sourceA, publicationVersionId: 'latest' }, sourceB, sourceC, transitive, shared]
      }).success
    ).toBe(false)
    expect(
      publicationCompositionLockSchema.safeParse({
        ...lock,
        sources: [{ ...sourceA, snapshotHash: 'not-a-digest' }, sourceB, sourceC, transitive, shared]
      }).success
    ).toBe(false)
    expect(
      publicationCompositionLockSchema.safeParse({
        ...lock,
        sources: [
          {
            ...sourceA,
            origin: {
              kind: 'connector',
              connectorId: uuidV7(601),
              linkId: 'link-a',
              connectorSortOrder: 0,
              publicationSortOrder: 0
            }
          },
          sourceB,
          sourceC,
          transitive,
          shared
        ]
      }).success
    ).toBe(false)
    expect(publicationCompositionLockSchema.safeParse({ ...lock, unexpected: true }).success).toBe(false)
  })
})
