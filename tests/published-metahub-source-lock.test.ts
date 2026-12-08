import { describe, expect, it } from 'vitest'
import { publishedMetahubSourceGraphLockSchema, type PublishedMetahubSourceLock } from '@teknokomo/platformo-react-contracts'

const uuidV7 = (value: number): string => `018f12ab-1234-7abc-9abc-${value.toString(16).padStart(12, '0')}`
const digest = (value: number): string => value.toString(16).padStart(64, '0')

const dependencySource: PublishedMetahubSourceLock = {
  sourceId: uuidV7(1),
  namespace: 'shared.types',
  owner: { kind: 'workspace', id: uuidV7(11) },
  sourceMetahubId: uuidV7(21),
  publicationId: uuidV7(31),
  publicationVersionId: uuidV7(41),
  snapshotHash: digest(1),
  dependencies: []
}

const rootSource: PublishedMetahubSourceLock = {
  sourceId: uuidV7(2),
  namespace: 'world',
  owner: { kind: 'organization', id: uuidV7(12) },
  sourceMetahubId: uuidV7(22),
  publicationId: uuidV7(32),
  publicationVersionId: uuidV7(42),
  snapshotHash: digest(2),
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
}

const graph = {
  schemaVersion: 1,
  rootSourceIds: [rootSource.sourceId],
  sources: [rootSource, dependencySource]
}

describe('published metahub source graph locks', () => {
  it('locks immutable publication revisions, hashes, namespaces, owners, and dependency closure', () => {
    expect(publishedMetahubSourceGraphLockSchema.parse(graph)).toEqual(graph)
  })

  it('accepts canonical external user UUIDs while keeping managed owners on UUID v7', () => {
    const externalUserId = '123e4567-e89b-42d3-a456-426614174000'
    expect(
      publishedMetahubSourceGraphLockSchema.safeParse({
        ...graph,
        sources: [{ ...rootSource, owner: { kind: 'user', id: externalUserId } }, dependencySource]
      }).success
    ).toBe(true)
    expect(
      publishedMetahubSourceGraphLockSchema.safeParse({
        ...graph,
        sources: [{ ...rootSource, owner: { kind: 'workspace', id: externalUserId } }, dependencySource]
      }).success
    ).toBe(false)
  })

  it('rejects missing or mismatched exact dependency locks and unreachable sources', () => {
    expect(publishedMetahubSourceGraphLockSchema.safeParse({ ...graph, sources: [rootSource] }).success).toBe(false)
    expect(
      publishedMetahubSourceGraphLockSchema.safeParse({
        ...graph,
        sources: [{ ...rootSource, dependencies: [{ ...rootSource.dependencies[0], snapshotHash: digest(99) }] }, dependencySource]
      }).success
    ).toBe(false)
    expect(publishedMetahubSourceGraphLockSchema.safeParse({ ...graph, rootSourceIds: [dependencySource.sourceId] }).success).toBe(false)
  })

  it('rejects cycles, duplicate namespaces, non-v7 identities, and unknown fields', () => {
    expect(
      publishedMetahubSourceGraphLockSchema.safeParse({
        ...graph,
        sources: [
          rootSource,
          {
            ...dependencySource,
            dependencies: [
              {
                sourceId: rootSource.sourceId,
                namespace: rootSource.namespace,
                sourceMetahubId: rootSource.sourceMetahubId,
                publicationId: rootSource.publicationId,
                publicationVersionId: rootSource.publicationVersionId,
                snapshotHash: rootSource.snapshotHash,
                required: true
              }
            ]
          }
        ]
      }).success
    ).toBe(false)
    expect(
      publishedMetahubSourceGraphLockSchema.safeParse({
        ...graph,
        sources: [rootSource, { ...dependencySource, namespace: rootSource.namespace }]
      }).success
    ).toBe(false)
    expect(
      publishedMetahubSourceGraphLockSchema.safeParse({
        ...graph,
        sources: [{ ...rootSource, sourceId: 'source-one' }, dependencySource]
      }).success
    ).toBe(false)
    expect(publishedMetahubSourceGraphLockSchema.safeParse({ ...graph, untrusted: true }).success).toBe(false)
  })
})
