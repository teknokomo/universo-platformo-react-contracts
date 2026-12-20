import { describe, expect, it } from 'vitest'
import { PUBLICATION_COMPOSITION_ORDER_POLICY } from '@teknokomo/platformo-react-contracts'
import {
  MAX_SUITE_DATA_TRANSFER_PACKAGE_FILES,
  SUITE_ARCHIVE_DATA_CATEGORIES,
  SUITE_ARCHIVE_MANIFEST_VERSION,
  SUITE_DATA_TRANSFER_PACKAGE_CONFIGURATION_PATH,
  SUITE_DATA_TRANSFER_PACKAGE_VERSION,
  suiteArchiveManifestSchema,
  suiteDataTransferPackageSchema,
  validateSuiteDataTransferPackageBindings,
  type SuiteDataTransferManifest,
  type SuiteDataTransferPackage
} from '@teknokomo/platformo-react-contracts/archive'

const uuidV7 = (value: number): string => `018f12ab-1234-7abc-9abc-${value.toString(16).padStart(12, '0')}`
const digest = (value: string): string => value.repeat(64)
const sourceApplicationIds = [uuidV7(2), uuidV7(20)]

const makeDataManifest = (applicationIndex: number): SuiteDataTransferManifest => {
  const sourceApplicationId = sourceApplicationIds[applicationIndex]!
  const sourceApplication = packageManifest.applications[applicationIndex]!
  const dataFile = packageFiles.find(
    (file): file is Extract<SuiteDataTransferPackage['files'][number], { kind: 'jsonl-dataset' }> =>
      file.kind === 'jsonl-dataset' && file.sourceApplicationId === sourceApplicationId
  )!
  const sourceScopeId = uuidV7(80 + applicationIndex)
  const sourceApplicationPathPrefix = `applications/${sourceApplicationId}/`

  return {
    dataTransferVersion: 1,
    snapshot: {
      snapshotId: sourceApplication.sourceSnapshot.snapshotId,
      sourceApplicationId,
      sourceSnapshotId: sourceApplication.sourceSnapshot.sourceSnapshotId,
      sourceSnapshotSha256: sourceApplication.sourceSnapshot.sourceSnapshotSha256,
      sourceRelease: sourceApplication.sourceRelease,
      capturedAt: '2026-12-18T00:00:00.000Z',
      consistency: sourceApplication.sourceSnapshot.consistency
    },
    datasets: [
      {
        datasetKey: dataFile.datasetKey,
        category: 'seed',
        sourceDatasetId: dataFile.sourceDatasetId,
        schema: { schemaId: `app${applicationIndex + 1}.catalog`, version: 1, sha256: digest('b') },
        scopeMapping: { sourceScope: { id: sourceScopeId, kind: 'application' }, targetScope: 'mapped-application' },
        recordOwnerFieldMapping: {
          fieldName: 'ownerId',
          sourceOwnerScopeId: sourceScopeId,
          targetOwnerRole: 'target-scope-owner'
        },
        idRemapping: {
          strategy: 'persisted-import-operation-map',
          sourceRecordIdField: 'id',
          targetRecordIdField: 'id',
          targetIdFormat: 'uuidv7',
          mappingKey: 'snapshot-dataset-source-record',
          retryBehavior: 'reuse-existing-map'
        },
        recordReferenceMappings: [],
        recordCount: dataFile.recordCount,
        byteCount: dataFile.size
      }
    ],
    files: [
      {
        path: dataFile.path.slice(sourceApplicationPathPrefix.length),
        kind: 'jsonl-dataset',
        format: 'jsonl',
        encoding: 'utf-8',
        datasetKey: dataFile.datasetKey,
        sourceDatasetId: dataFile.sourceDatasetId,
        sourceDataFileId: dataFile.sourceDataFileId,
        size: dataFile.size,
        sha256: dataFile.sha256,
        recordCount: dataFile.recordCount
      }
    ],
    totals: {
      datasetCount: 1,
      fileCount: 1,
      recordCount: dataFile.recordCount,
      byteCount: dataFile.size
    }
  }
}

const packageFiles: SuiteDataTransferPackage['files'] = [
  {
    path: SUITE_DATA_TRANSFER_PACKAGE_CONFIGURATION_PATH,
    kind: 'configuration-suite-archive-v1',
    size: 200,
    compressedSize: 180,
    sha256: digest('a')
  },
  ...sourceApplicationIds.flatMap((sourceApplicationId, index) => [
    {
      path: `data-manifests/${sourceApplicationId}.json`,
      kind: 'data-transfer-manifest-v1' as const,
      sourceApplicationId,
      size: 512,
      compressedSize: 256,
      sha256: digest(index === 0 ? 'b' : 'c')
    },
    {
      path: `applications/${sourceApplicationId}/data/catalog/part-00001.jsonl`,
      kind: 'jsonl-dataset' as const,
      sourceApplicationId,
      datasetKey: `app${index + 1}.seed.catalog`,
      sourceDatasetId: uuidV7(30 + index),
      sourceDataFileId: uuidV7(40 + index),
      size: 20 + index * 10,
      compressedSize: 10 + index * 5,
      sha256: digest(index === 0 ? 'd' : 'e'),
      recordCount: 2 + index
    }
  ])
]

const packageManifest: SuiteDataTransferPackage = {
  packageVersion: SUITE_DATA_TRANSFER_PACKAGE_VERSION,
  applications: sourceApplicationIds.map((sourceApplicationId, applicationIndex) => ({
    sourceApplicationId,
    manifestPath: `data-manifests/${sourceApplicationId}.json`,
    sourceRelease: {
      releaseVersion: 'release-7',
      sourceKind: 'publication',
      snapshotHash: digest(sourceApplicationId === sourceApplicationIds[0] ? '1' : '2')
    },
    sourceSnapshot: {
      snapshotId: uuidV7(100 + applicationIndex),
      sourceSnapshotId: uuidV7(110 + applicationIndex),
      sourceSnapshotSha256: digest(applicationIndex === 0 ? '3' : '4'),
      consistency: 'immutable-source-revision'
    }
  })),
  files: packageFiles,
  totals: {
    applicationCount: sourceApplicationIds.length,
    fileCount: packageFiles.length,
    dataFileCount: 2,
    recordCount: 5,
    byteCount: packageFiles.reduce((sum, file) => sum + file.size, 0),
    compressedByteCount: packageFiles.reduce((sum, file) => sum + file.compressedSize, 0)
  }
}

const legacyConfigurationArchiveV1 = {
  archiveVersion: SUITE_ARCHIVE_MANIFEST_VERSION,
  generatedAt: '2026-12-18T00:00:00.000Z',
  platformContractAbiVersion: 1,
  productArtifacts: [],
  packages: [],
  sourceLocks: [],
  applications: [
    {
      sourceApplicationId: uuidV7(70),
      applicationKey: 'standalone',
      sourceKind: 'application',
      sourceCompositionLock: {
        schemaVersion: 1,
        orderPolicy: PUBLICATION_COMPOSITION_ORDER_POLICY,
        sources: [],
        defaultLayoutSourceLinkId: null
      }
    }
  ],
  applicationLinks: [],
  metahubs: [],
  metahubRootSourceIds: [],
  dataCategories: SUITE_ARCHIVE_DATA_CATEGORIES.map((category) => ({
    category,
    state: category === 'credentials-and-secrets' ? 'not-exported' : 'not-selected',
    itemCount: 0
  })),
  files: [
    {
      path: 'applications/standalone/release.json',
      kind: 'application-release',
      mediaType: 'application/json',
      size: 1,
      compressedSize: 1,
      sha256: digest('f'),
      sourceId: uuidV7(70),
      revision: '1',
      ownerId: uuidV7(70),
      references: []
    }
  ],
  totalCompressedBytes: 1,
  totalUncompressedBytes: 1
}

describe('suite data-transfer package v1', () => {
  it('binds a configuration-only suite v1 archive to data manifests and JSONL files for multiple applications', () => {
    expect(suiteDataTransferPackageSchema.parse(packageManifest)).toEqual(packageManifest)
  })

  it('keeps the existing suite archive v1 manifest example valid and independently versioned', () => {
    expect(suiteArchiveManifestSchema.parse(legacyConfigurationArchiveV1)).toEqual(legacyConfigurationArchiveV1)
    expect(suiteArchiveManifestSchema.safeParse({ ...legacyConfigurationArchiveV1, packageVersion: 1 }).success).toBe(false)
  })

  it('rejects unsafe paths, wrong application path bindings, invalid hashes, and unknown fields', () => {
    const traversal = structuredClone(packageManifest)
    const dataFile = traversal.files.find((file) => file.kind === 'jsonl-dataset')
    if (dataFile?.kind === 'jsonl-dataset') dataFile.path = `applications/${dataFile.sourceApplicationId}/data/../escape.jsonl`
    expect(suiteDataTransferPackageSchema.safeParse(traversal).success).toBe(false)

    const wrongManifestPath = structuredClone(packageManifest)
    const manifestFile = wrongManifestPath.files.find((file) => file.kind === 'data-transfer-manifest-v1')
    if (manifestFile?.kind === 'data-transfer-manifest-v1') manifestFile.path = 'data-manifests/other.json'
    expect(suiteDataTransferPackageSchema.safeParse(wrongManifestPath).success).toBe(false)

    const invalidHash = structuredClone(packageManifest)
    invalidHash.files[0]!.sha256 = 'not-a-sha256'
    expect(suiteDataTransferPackageSchema.safeParse(invalidHash).success).toBe(false)

    expect(suiteDataTransferPackageSchema.safeParse({ ...packageManifest, targetApplicationId: uuidV7(99) }).success).toBe(false)
  })

  it('rejects unknown and duplicate application references', () => {
    const unknownApplication = structuredClone(packageManifest)
    const dataFile = unknownApplication.files.find((file) => file.kind === 'jsonl-dataset')
    if (dataFile?.kind === 'jsonl-dataset') {
      dataFile.sourceApplicationId = uuidV7(90)
      dataFile.path = `applications/${dataFile.sourceApplicationId}/data/catalog/unknown.jsonl`
    }
    expect(suiteDataTransferPackageSchema.safeParse(unknownApplication).success).toBe(false)

    const duplicateApplication = structuredClone(packageManifest)
    duplicateApplication.applications[1] = structuredClone(duplicateApplication.applications[0]!)
    duplicateApplication.totals.applicationCount = duplicateApplication.applications.length
    expect(suiteDataTransferPackageSchema.safeParse(duplicateApplication).success).toBe(false)
  })

  it('rejects file-count bounds, inventory total mismatches, and duplicate paths', () => {
    expect(
      suiteDataTransferPackageSchema.safeParse({
        ...packageManifest,
        totals: { ...packageManifest.totals, fileCount: MAX_SUITE_DATA_TRANSFER_PACKAGE_FILES + 1 }
      }).success
    ).toBe(false)

    const wrongTotal = structuredClone(packageManifest)
    wrongTotal.totals.byteCount += 1
    expect(suiteDataTransferPackageSchema.safeParse(wrongTotal).success).toBe(false)

    const wrongDataFileCount = structuredClone(packageManifest)
    wrongDataFileCount.totals.dataFileCount += 1
    expect(suiteDataTransferPackageSchema.safeParse(wrongDataFileCount).success).toBe(false)

    const wrongRecordCount = structuredClone(packageManifest)
    wrongRecordCount.totals.recordCount += 1
    expect(suiteDataTransferPackageSchema.safeParse(wrongRecordCount).success).toBe(false)

    const duplicatePath = structuredClone(packageManifest)
    duplicatePath.files[1]!.path = duplicatePath.files[2]!.path
    expect(suiteDataTransferPackageSchema.safeParse(duplicatePath).success).toBe(false)
  })

  it('represents applications with no selected runtime rows without fabricating data files', () => {
    const emptyDataPackage: SuiteDataTransferPackage = {
      ...structuredClone(packageManifest),
      files: packageManifest.files.filter((file) => file.kind !== 'jsonl-dataset'),
      totals: {
        applicationCount: packageManifest.applications.length,
        fileCount: packageManifest.files.length - packageManifest.totals.dataFileCount,
        dataFileCount: 0,
        recordCount: 0,
        byteCount: packageManifest.files.filter((file) => file.kind !== 'jsonl-dataset').reduce((sum, file) => sum + file.size, 0),
        compressedByteCount: packageManifest.files
          .filter((file) => file.kind !== 'jsonl-dataset')
          .reduce((sum, file) => sum + file.compressedSize, 0)
      }
    }
    expect(suiteDataTransferPackageSchema.parse(emptyDataPackage)).toEqual(emptyDataPackage)

    const missingReleaseBinding = structuredClone(packageManifest) as unknown as {
      applications: Array<Record<string, unknown>>
    }
    delete missingReleaseBinding.applications[0]!.sourceRelease
    expect(suiteDataTransferPackageSchema.safeParse(missingReleaseBinding).success).toBe(false)

    const missingSnapshotBinding = structuredClone(packageManifest) as unknown as {
      applications: Array<Record<string, unknown>>
    }
    delete missingSnapshotBinding.applications[0]!.sourceSnapshot
    expect(suiteDataTransferPackageSchema.safeParse(missingSnapshotBinding).success).toBe(false)
  })

  it('binds per-application data manifests and references to exact configuration releases and file inventories', () => {
    const dataManifests = new Map(sourceApplicationIds.map((id, index) => [id, makeDataManifest(index)]))
    const configurationReleases = new Map(
      packageManifest.applications.map(({ sourceApplicationId, sourceRelease }) => [sourceApplicationId, sourceRelease])
    )

    expect(
      validateSuiteDataTransferPackageBindings({
        packageManifest,
        dataManifests,
        configurationReleases
      })
    ).toEqual({ valid: true, violations: [] })

    const mismatchedRelease = new Map(dataManifests)
    const firstManifest = structuredClone(mismatchedRelease.get(sourceApplicationIds[0]!)!)
    firstManifest.snapshot.sourceRelease.snapshotHash = digest('9')
    mismatchedRelease.set(sourceApplicationIds[0]!, firstManifest)
    expect(
      validateSuiteDataTransferPackageBindings({ packageManifest, dataManifests: mismatchedRelease, configurationReleases }).violations
    ).toContainEqual({ code: 'data-release-mismatch', sourceApplicationId: sourceApplicationIds[0] })

    const mismatchedSnapshot = new Map(dataManifests)
    const snapshotManifest = structuredClone(mismatchedSnapshot.get(sourceApplicationIds[0]!)!)
    snapshotManifest.snapshot.sourceSnapshotSha256 = digest('8')
    mismatchedSnapshot.set(sourceApplicationIds[0]!, snapshotManifest)
    expect(
      validateSuiteDataTransferPackageBindings({ packageManifest, dataManifests: mismatchedSnapshot, configurationReleases }).violations
    ).toContainEqual({ code: 'data-snapshot-mismatch', sourceApplicationId: sourceApplicationIds[0] })

    const orphanReference = new Map(dataManifests)
    const referencingManifest = structuredClone(orphanReference.get(sourceApplicationIds[0]!)!)
    referencingManifest.datasets[0]!.recordReferenceMappings = [
      {
        sourceFieldName: 'categoryId',
        targetFieldName: 'categoryId',
        referencedSourceApplicationId: uuidV7(999),
        referencedDatasetKey: 'missing.catalog',
        referencedSourceRecordIdField: 'id',
        missingReferenceBehavior: 'fail'
      }
    ]
    orphanReference.set(sourceApplicationIds[0]!, referencingManifest)
    expect(
      validateSuiteDataTransferPackageBindings({ packageManifest, dataManifests: orphanReference, configurationReleases }).violations
    ).toContainEqual({
      code: 'record-reference-application-missing',
      sourceApplicationId: sourceApplicationIds[0],
      datasetKey: referencingManifest.datasets[0]!.datasetKey
    })
  })
})
