import { describe, expect, it } from 'vitest'
import {
  PUBLICATION_COMPOSITION_ORDER_POLICY,
  SUITE_ARCHIVE_DATA_CATEGORIES,
  suiteArchiveManifestSchema,
  type PublicationCompositionLock,
  type PublishedMetahubSourceLock,
  type SuiteArchiveManifest
} from '@teknokomo/platformo-react-contracts'

const uuidV7 = (value: number): string => `018f12ab-1234-7abc-9abc-${value.toString(16).padStart(12, '0')}`
const digest = (value: string): string => value.repeat(64)

const metahub: PublishedMetahubSourceLock = {
  sourceId: uuidV7(1),
  namespace: 'world',
  owner: { kind: 'workspace', id: uuidV7(2) },
  sourceMetahubId: uuidV7(3),
  publicationId: uuidV7(4),
  publicationVersionId: uuidV7(5),
  snapshotHash: digest('a'),
  dependencies: []
}

const compositionLock: PublicationCompositionLock = {
  schemaVersion: 1,
  orderPolicy: PUBLICATION_COMPOSITION_ORDER_POLICY,
  sources: [
    {
      ...metahub,
      origin: {
        kind: 'connector',
        connectorId: uuidV7(6),
        linkId: uuidV7(7),
        connectorSortOrder: 0,
        publicationSortOrder: 0
      },
      accessState: 'available',
      updatePolicy: 'pinned'
    }
  ],
  defaultLayoutSourceLinkId: uuidV7(7)
}

const manifest: SuiteArchiveManifest = {
  archiveVersion: 1,
  generatedAt: '2026-12-06T00:00:00.000Z',
  platformContractAbiVersion: 1,
  productArtifacts: [
    {
      productId: 'universo-mmoomm',
      revision: 'b'.repeat(40),
      adapterSha256: digest('c'),
      browserUiSha256: digest('d'),
      contractAbiVersion: 3
    }
  ],
  packages: [{ name: '@universo-react/apps-template-playcanvas', version: '0.1.0', integrity: `sha512-${'a'.repeat(86)}==` }],
  sourceLocks: [
    {
      schemaVersion: 1,
      sources: [
        {
          sourceId: uuidV7(20),
          revision: 'f'.repeat(40),
          files: [{ path: 'src/adapter.js', sha256: digest('1') }]
        }
      ]
    }
  ],
  applications: [
    { sourceApplicationId: uuidV7(8), applicationKey: 'mmoomm', sourceKind: 'publication', sourceCompositionLock: compositionLock }
  ],
  applicationLinks: [],
  metahubs: [metahub],
  metahubRootSourceIds: [metahub.sourceId],
  dataCategories: SUITE_ARCHIVE_DATA_CATEGORIES.map((category) => ({
    category,
    state: category === 'credentials-and-secrets' ? 'not-exported' : 'not-selected',
    itemCount: 0
  })),
  files: [
    {
      path: 'applications/mmoomm/release.json',
      kind: 'application-release',
      mediaType: 'application/json',
      size: 3,
      compressedSize: 3,
      sha256: digest('e'),
      sourceId: metahub.sourceId,
      revision: metahub.publicationVersionId,
      ownerId: uuidV7(8),
      references: [metahub.sourceId]
    },
    {
      path: 'src/adapter.js',
      kind: 'module-source',
      mediaType: 'application/javascript',
      size: 10,
      compressedSize: 10,
      sha256: digest('1'),
      sourceId: uuidV7(20),
      revision: 'f'.repeat(40),
      ownerId: uuidV7(8),
      references: [uuidV7(8)]
    }
  ],
  totalCompressedBytes: 13,
  totalUncompressedBytes: 13
}

describe('suite archive manifest', () => {
  it('accepts explicit data states, exact application/metahub locks, artifacts, and hashed files', () => {
    expect(suiteArchiveManifestSchema.parse(manifest)).toEqual(manifest)
  })

  it('accepts archive version 1 manifests created before application links were declared', () => {
    const { applicationLinks, ...earlierManifest } = manifest

    expect(applicationLinks).toEqual([])
    expect(suiteArchiveManifestSchema.parse(earlierManifest).applicationLinks).toBeUndefined()
  })

  it('requires an explicit empty lock for an independent application', () => {
    const independentManifest: SuiteArchiveManifest = {
      ...manifest,
      applications: [
        {
          sourceApplicationId: uuidV7(9),
          applicationKey: 'independent',
          sourceKind: 'application',
          sourceCompositionLock: {
            schemaVersion: 1,
            orderPolicy: PUBLICATION_COMPOSITION_ORDER_POLICY,
            sources: [],
            defaultLayoutSourceLinkId: null
          }
        }
      ],
      files: [
        { ...manifest.files[0]!, sourceId: uuidV7(9), revision: 'b'.repeat(40), ownerId: uuidV7(9), references: [] },
        manifest.files[1]!
      ],
      metahubs: [],
      metahubRootSourceIds: []
    }

    expect(suiteArchiveManifestSchema.parse(independentManifest)).toEqual(independentManifest)
    expect(
      suiteArchiveManifestSchema.safeParse({
        ...independentManifest,
        applications: [{ ...independentManifest.applications[0], sourceKind: 'publication' }]
      }).success
    ).toBe(false)
  })

  it('accepts only application links whose consumer and provider are in the suite', () => {
    const linked = {
      ...manifest,
      applications: [
        ...manifest.applications,
        {
          sourceApplicationId: uuidV7(9),
          applicationKey: 'ringo',
          sourceKind: 'application' as const,
          sourceCompositionLock: {
            schemaVersion: 1 as const,
            orderPolicy: PUBLICATION_COMPOSITION_ORDER_POLICY,
            sources: [],
            defaultLayoutSourceLinkId: null
          }
        }
      ],
      applicationLinks: [
        {
          consumerApplicationKey: 'mmoomm',
          providerApplicationKey: 'ringo',
          capability: 'messaging.conversations' as const,
          contractVersion: '2' as const
        }
      ]
    }

    expect(suiteArchiveManifestSchema.parse(linked).applicationLinks).toEqual(linked.applicationLinks)
    const versionOneLinked = {
      ...linked,
      applicationLinks: [{ ...linked.applicationLinks[0]!, contractVersion: '1' as const }]
    }
    expect(suiteArchiveManifestSchema.parse(versionOneLinked).applicationLinks).toEqual(versionOneLinked.applicationLinks)
    expect(
      suiteArchiveManifestSchema.safeParse({
        ...linked,
        applicationLinks: [{ ...linked.applicationLinks[0], providerApplicationKey: 'external' }]
      }).success
    ).toBe(false)
    expect(
      suiteArchiveManifestSchema.safeParse({
        ...linked,
        applicationLinks: [{ ...linked.applicationLinks[0], providerApplicationKey: 'mmoomm' }]
      }).success
    ).toBe(false)
  })

  it('rejects unsafe paths, case-fold collisions, mismatched totals, and excessive compression ratios', () => {
    expect(
      suiteArchiveManifestSchema.safeParse({
        ...manifest,
        files: [{ ...manifest.files[0], path: '../outside.json' }]
      }).success
    ).toBe(false)
    expect(
      suiteArchiveManifestSchema.safeParse({
        ...manifest,
        files: [manifest.files[0], { ...manifest.files[0], path: 'Applications/MMOOMM/release.json' }],
        totalCompressedBytes: 6,
        totalUncompressedBytes: 6
      }).success
    ).toBe(false)
    expect(suiteArchiveManifestSchema.safeParse({ ...manifest, totalUncompressedBytes: 14 }).success).toBe(false)
    expect(
      suiteArchiveManifestSchema.safeParse({
        ...manifest,
        files: [{ ...manifest.files[0], size: 1_000_000, compressedSize: 1 }],
        totalCompressedBytes: 1,
        totalUncompressedBytes: 1_000_000
      }).success
    ).toBe(false)
  })

  it('requires every data category and forbids credentials or secret contents', () => {
    expect(
      suiteArchiveManifestSchema.safeParse({
        ...manifest,
        dataCategories: manifest.dataCategories.filter((entry) => entry.category !== 'workspace-records')
      }).success
    ).toBe(false)
    expect(
      suiteArchiveManifestSchema.safeParse({
        ...manifest,
        dataCategories: manifest.dataCategories.map((entry) =>
          entry.category === 'credentials-and-secrets' ? { ...entry, state: 'present' as const, itemCount: 1 } : entry
        )
      }).success
    ).toBe(false)
  })

  it('rejects changed revisions, missing dependency closure, and cyclic metahub dependencies', () => {
    expect(
      suiteArchiveManifestSchema.safeParse({
        ...manifest,
        applications: [
          {
            ...manifest.applications[0],
            sourceCompositionLock: {
              ...compositionLock,
              sources: [{ ...compositionLock.sources[0], publicationVersionId: uuidV7(99) }]
            }
          }
        ]
      }).success
    ).toBe(false)

    const secondMetahub: PublishedMetahubSourceLock = {
      ...metahub,
      sourceId: uuidV7(10),
      namespace: 'world.dependencies',
      sourceMetahubId: uuidV7(11),
      publicationId: uuidV7(12),
      publicationVersionId: uuidV7(13),
      snapshotHash: digest('f'),
      dependencies: [
        {
          sourceId: metahub.sourceId,
          namespace: metahub.namespace,
          sourceMetahubId: metahub.sourceMetahubId,
          publicationId: metahub.publicationId,
          publicationVersionId: metahub.publicationVersionId,
          snapshotHash: metahub.snapshotHash,
          required: true
        }
      ]
    }
    const cyclicMetahub: PublishedMetahubSourceLock = {
      ...metahub,
      dependencies: [
        {
          sourceId: secondMetahub.sourceId,
          namespace: secondMetahub.namespace,
          sourceMetahubId: secondMetahub.sourceMetahubId,
          publicationId: secondMetahub.publicationId,
          publicationVersionId: secondMetahub.publicationVersionId,
          snapshotHash: secondMetahub.snapshotHash,
          required: true
        }
      ]
    }

    expect(
      suiteArchiveManifestSchema.safeParse({
        ...manifest,
        metahubs: [cyclicMetahub, secondMetahub],
        metahubRootSourceIds: [metahub.sourceId]
      }).success
    ).toBe(false)
    expect(suiteArchiveManifestSchema.safeParse({ ...manifest, metahubs: [] }).success).toBe(false)
  })
})
