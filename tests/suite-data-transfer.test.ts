import { describe, expect, it } from 'vitest'
import {
  MAX_SUITE_DATA_TRANSFER_FILE_BYTES,
  SUITE_DATA_TRANSFER_MANIFEST_VERSION,
  suiteDataTransferAllowlistSchema,
  suiteDataTransferManifestSchema,
  suiteDataTransferRecordShapeSchema,
  validateSuiteDataTransferManifestAllowlist,
  validateSuiteDataTransferRecords,
  type SuiteDataTransferAllowlist,
  type SuiteDataTransferManifest
} from '@teknokomo/platformo-react-contracts/archive'

const uuidV7 = (value: number): string => `018f12ab-1234-7abc-9abc-${value.toString(16).padStart(12, '0')}`
const digest = (value: string): string => value.repeat(64)
const scopeId = uuidV7(3)

const manifest: SuiteDataTransferManifest = {
  dataTransferVersion: SUITE_DATA_TRANSFER_MANIFEST_VERSION,
  snapshot: {
    snapshotId: uuidV7(1),
    sourceApplicationId: uuidV7(2),
    sourceSnapshotId: uuidV7(4),
    sourceSnapshotSha256: digest('a'),
    sourceRelease: { releaseVersion: 'release-7', sourceKind: 'publication', snapshotHash: digest('d') },
    capturedAt: '2026-12-18T00:00:00.000Z',
    consistency: 'immutable-source-revision'
  },
  datasets: [
    {
      datasetKey: 'mmoomm.seed.market-catalog',
      category: 'seed',
      sourceDatasetId: uuidV7(5),
      schema: { schemaId: 'mmoomm.market-item', version: 1, sha256: digest('b') },
      scopeMapping: { sourceScope: { id: scopeId, kind: 'application' }, targetScope: 'mapped-application' },
      recordOwnerFieldMapping: {
        fieldName: 'ownerId',
        sourceOwnerScopeId: scopeId,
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
      recordCount: 2,
      byteCount: 20
    }
  ],
  files: [
    {
      path: 'data/mmoomm.seed.market-catalog/part-00001.jsonl',
      kind: 'jsonl-dataset',
      format: 'jsonl',
      encoding: 'utf-8',
      datasetKey: 'mmoomm.seed.market-catalog',
      sourceDatasetId: uuidV7(5),
      sourceDataFileId: uuidV7(6),
      size: 20,
      sha256: digest('c'),
      recordCount: 2
    }
  ],
  totals: { datasetCount: 1, fileCount: 1, recordCount: 2, byteCount: 20 }
}

const allowlist: SuiteDataTransferAllowlist = [
  {
    datasetKey: 'mmoomm.seed.market-catalog',
    category: 'seed',
    schema: { schemaId: 'mmoomm.market-item', version: 1, sha256: digest('b') },
    recordSchema: {
      fields: [
        { name: 'id', targetName: 'id', type: 'uuidv7', required: true, nullable: false },
        { name: 'ownerId', targetName: 'ownerId', type: 'uuid', required: true, nullable: false },
        { name: 'code', targetName: 'code', type: 'string', required: true, nullable: false, maxLength: 64 },
        { name: 'name', targetName: 'name', type: 'string', required: true, nullable: false, maxLength: 160 },
        { name: 'quantity', targetName: 'quantity', type: 'integer', required: true, nullable: false, minimum: 0, maximum: 10_000 },
        { name: 'enabled', targetName: 'enabled', type: 'boolean', required: true, nullable: false },
        { name: 'catalogId', targetName: 'catalogId', type: 'uuidv7', required: false, nullable: true }
      ]
    },
    allowedSourceScopeKinds: ['application'],
    allowedTargetScopes: ['mapped-application'],
    allowedTargetOwnerRoles: ['target-scope-owner'],
    allowOwnerlessRecords: false,
    maxRecordCount: 1_000,
    maxByteCount: 1_000_000
  }
]

describe('suite data-transfer manifest v1', () => {
  it('parses seed and selected-runtime datasets under strict snapshot and remapping contracts', () => {
    expect(suiteDataTransferManifestSchema.parse(manifest)).toEqual(manifest)

    const runtimeManifest: SuiteDataTransferManifest = {
      ...manifest,
      snapshot: { ...manifest.snapshot, consistency: 'repeatable-read' },
      datasets: [{ ...manifest.datasets[0]!, datasetKey: 'mmoomm.runtime.ship-state', category: 'selected-runtime' }],
      files: [
        {
          ...manifest.files[0]!,
          datasetKey: 'mmoomm.runtime.ship-state',
          path: 'data/mmoomm.runtime.ship-state/part-00001.jsonl'
        }
      ]
    }

    expect(suiteDataTransferManifestSchema.parse(runtimeManifest)).toEqual(runtimeManifest)
  })

  it('requires an exact host-owned dataset allowlist entry and mapping policy', () => {
    expect(suiteDataTransferAllowlistSchema.parse(allowlist)).toEqual(allowlist)
    expect(validateSuiteDataTransferManifestAllowlist(manifest, allowlist)).toEqual({ allowed: true, violations: [] })
    expect(validateSuiteDataTransferManifestAllowlist(manifest, [])).toEqual({
      allowed: false,
      violations: [{ code: 'invalid-allowlist' }]
    })

    const unlisted = structuredClone(manifest)
    unlisted.datasets[0]!.datasetKey = 'mmoomm.seed.unlisted'
    unlisted.files[0]!.datasetKey = 'mmoomm.seed.unlisted'
    expect(validateSuiteDataTransferManifestAllowlist(unlisted, allowlist)).toEqual({
      allowed: false,
      violations: [{ datasetKey: 'mmoomm.seed.unlisted', code: 'dataset-not-allowlisted' }]
    })

    const ownerless = structuredClone(manifest)
    ownerless.datasets[0]!.recordOwnerFieldMapping = null
    expect(validateSuiteDataTransferManifestAllowlist(ownerless, allowlist)).toEqual({
      allowed: false,
      violations: [{ datasetKey: ownerless.datasets[0]!.datasetKey, code: 'owner-mapping-policy-mismatch' }]
    })
    expect(validateSuiteDataTransferManifestAllowlist(ownerless, [{ ...allowlist[0]!, allowOwnerlessRecords: true }]).allowed).toBe(true)
  })

  it('requires non-null identity and mapped owner fields for every record', () => {
    const invalidShapes = [
      { name: 'optional identity', fieldName: 'id', patch: { required: false } },
      { name: 'nullable identity', fieldName: 'id', patch: { nullable: true } },
      { name: 'optional owner', fieldName: 'ownerId', patch: { required: false } },
      { name: 'nullable owner', fieldName: 'ownerId', patch: { nullable: true } }
    ] as const

    for (const invalidShape of invalidShapes) {
      const invalidAllowlist = structuredClone(allowlist)
      const field = invalidAllowlist[0]!.recordSchema.fields.find(({ name }) => name === invalidShape.fieldName)
      expect(field, invalidShape.name).toBeDefined()
      Object.assign(field!, invalidShape.patch)

      expect(validateSuiteDataTransferManifestAllowlist(manifest, invalidAllowlist), invalidShape.name).toEqual({
        allowed: false,
        violations: [{ datasetKey: manifest.datasets[0]!.datasetKey, code: 'record-schema-mapping-mismatch' }]
      })
    }
  })

  it('validates JSONL rows against a closed, bounded trusted record shape', () => {
    const records = [
      {
        id: uuidV7(50),
        ownerId: '4d1641a2-cfb9-4321-a093-c0f25367aa04',
        code: 'ore',
        name: 'Ore',
        quantity: 250,
        enabled: true
      }
    ]

    expect(validateSuiteDataTransferRecords(records, allowlist[0]!.recordSchema)).toEqual({ valid: true, violations: [] })
    expect(
      validateSuiteDataTransferRecords([{ ...records[0]!, admin: true, id: 'not-a-uuid', quantity: -1 }], allowlist[0]!.recordSchema)
    ).toEqual({
      valid: false,
      violations: [
        { recordIndex: 0, code: 'record-unknown-field' },
        { recordIndex: 0, fieldName: 'id', code: 'record-field-type-mismatch' },
        { recordIndex: 0, fieldName: 'quantity', code: 'record-field-out-of-range' }
      ]
    })

    expect(validateSuiteDataTransferRecords([{ ...records[0]!, name: 'x'.repeat(161) }], allowlist[0]!.recordSchema)).toEqual({
      valid: false,
      violations: [{ recordIndex: 0, fieldName: 'name', code: 'record-field-length-exceeded' }]
    })
    expect(validateSuiteDataTransferRecords([{ ...records[0]!, ownerId: null }], allowlist[0]!.recordSchema)).toEqual({
      valid: false,
      violations: [{ recordIndex: 0, fieldName: 'ownerId', code: 'record-null-not-allowed' }]
    })
    const withoutEnabled = Object.fromEntries(Object.entries(records[0]!).filter(([key]) => key !== 'enabled'))
    expect(validateSuiteDataTransferRecords([withoutEnabled], allowlist[0]!.recordSchema)).toEqual({
      valid: false,
      violations: [{ recordIndex: 0, fieldName: 'enabled', code: 'record-missing-required-field' }]
    })
  })

  it('requires identity, owner, and reference mappings to resolve to trusted source fields', () => {
    const missingIdentity = structuredClone(manifest)
    missingIdentity.datasets[0]!.idRemapping.sourceRecordIdField = 'sourceId'
    expect(validateSuiteDataTransferManifestAllowlist(missingIdentity, allowlist)).toEqual({
      allowed: false,
      violations: [{ datasetKey: missingIdentity.datasets[0]!.datasetKey, code: 'record-schema-mapping-mismatch' }]
    })

    const missingOwner = structuredClone(manifest)
    missingOwner.datasets[0]!.recordOwnerFieldMapping!.fieldName = 'missingOwner'
    expect(validateSuiteDataTransferManifestAllowlist(missingOwner, allowlist)).toEqual({
      allowed: false,
      violations: [{ datasetKey: missingOwner.datasets[0]!.datasetKey, code: 'record-schema-mapping-mismatch' }]
    })

    const unexpectedIdentityTarget = structuredClone(manifest)
    unexpectedIdentityTarget.datasets[0]!.idRemapping.targetRecordIdField = 'targetId'
    expect(validateSuiteDataTransferManifestAllowlist(unexpectedIdentityTarget, allowlist)).toEqual({
      allowed: false,
      violations: [{ datasetKey: unexpectedIdentityTarget.datasets[0]!.datasetKey, code: 'record-schema-mapping-mismatch' }]
    })

    const unexpectedReferenceTarget = structuredClone(manifest)
    unexpectedReferenceTarget.datasets[0]!.recordReferenceMappings = [
      {
        sourceFieldName: 'catalogId',
        targetFieldName: 'untrustedCatalogId',
        referencedSourceApplicationId: uuidV7(200),
        referencedDatasetKey: 'mmoomm.seed.market-catalog',
        referencedSourceRecordIdField: 'id',
        missingReferenceBehavior: 'fail'
      }
    ]
    expect(validateSuiteDataTransferManifestAllowlist(unexpectedReferenceTarget, allowlist)).toEqual({
      allowed: false,
      violations: [{ datasetKey: unexpectedReferenceTarget.datasets[0]!.datasetKey, code: 'record-schema-mapping-mismatch' }]
    })
  })

  it('rejects duplicate or unsafe field declarations and unbounded string fields', () => {
    expect(
      suiteDataTransferRecordShapeSchema.safeParse({
        fields: [
          { name: 'Code', targetName: 'Code', type: 'string', required: true, nullable: false, maxLength: 20 },
          { name: 'code', targetName: 'code', type: 'string', required: true, nullable: false, maxLength: 20 }
        ]
      }).success
    ).toBe(false)
    expect(
      suiteDataTransferRecordShapeSchema.safeParse({
        fields: [{ name: '__proto__', targetName: '__proto__', type: 'string', required: true, nullable: false, maxLength: 20 }]
      }).success
    ).toBe(false)
    expect(
      suiteDataTransferRecordShapeSchema.safeParse({
        fields: [{ name: 'name', targetName: 'name', type: 'string', required: true, nullable: false }]
      }).success
    ).toBe(false)
  })

  it('rejects categories outside the seed and selected-runtime allowlist', () => {
    for (const category of ['assets', 'identity-and-permissions', 'credentials-and-secrets']) {
      const input = structuredClone(manifest) as unknown as { datasets: Array<Record<string, unknown>> }
      input.datasets[0]!.category = category
      expect(suiteDataTransferManifestSchema.safeParse(input).success).toBe(false)
    }
  })

  it('requires an explicit safe per-record owner field mapping without target identity or permission data', () => {
    const wrongSourceScope = structuredClone(manifest)
    wrongSourceScope.datasets[0]!.recordOwnerFieldMapping!.sourceOwnerScopeId = uuidV7(7)
    expect(suiteDataTransferManifestSchema.safeParse(wrongSourceScope).success).toBe(false)

    const targetIdentityInArchive = structuredClone(manifest) as unknown as {
      datasets: Array<{ recordOwnerFieldMapping: Record<string, unknown> }>
    }
    targetIdentityInArchive.datasets[0]!.recordOwnerFieldMapping.targetOwnerId = uuidV7(8)
    expect(suiteDataTransferManifestSchema.safeParse(targetIdentityInArchive).success).toBe(false)

    const targetPermissionsInArchive = structuredClone(manifest) as unknown as {
      datasets: Array<{ recordOwnerFieldMapping: Record<string, unknown> }>
    }
    targetPermissionsInArchive.datasets[0]!.recordOwnerFieldMapping.permissions = ['admin']
    expect(suiteDataTransferManifestSchema.safeParse(targetPermissionsInArchive).success).toBe(false)

    for (const fieldName of ['constructor', 'prototype', '__proto__', 'owner.id']) {
      const unsafeOwnerField = structuredClone(manifest)
      unsafeOwnerField.datasets[0]!.recordOwnerFieldMapping!.fieldName = fieldName
      expect(suiteDataTransferManifestSchema.safeParse(unsafeOwnerField).success).toBe(false)
    }

    const identityFieldAsOwner = structuredClone(manifest)
    identityFieldAsOwner.datasets[0]!.recordOwnerFieldMapping!.fieldName = 'id'
    expect(suiteDataTransferManifestSchema.safeParse(identityFieldAsOwner).success).toBe(false)
  })

  it('rejects malformed SHA-256 values and file bounds', () => {
    const invalidHash = structuredClone(manifest)
    invalidHash.files[0]!.sha256 = 'not-a-digest'
    expect(suiteDataTransferManifestSchema.safeParse(invalidHash).success).toBe(false)

    const oversizedFile = structuredClone(manifest)
    oversizedFile.files[0]!.size = MAX_SUITE_DATA_TRANSFER_FILE_BYTES + 1
    oversizedFile.datasets[0]!.byteCount = oversizedFile.files[0]!.size
    oversizedFile.totals.byteCount = oversizedFile.files[0]!.size
    expect(suiteDataTransferManifestSchema.safeParse(oversizedFile).success).toBe(false)
  })

  it('rejects mismatched counts, runtime snapshots without repeatable-read, and unknown fields', () => {
    expect(suiteDataTransferManifestSchema.safeParse({ ...manifest, totals: { ...manifest.totals, recordCount: 3 } }).success).toBe(false)

    const runtimeWithWeakSnapshot = structuredClone(manifest)
    runtimeWithWeakSnapshot.datasets[0]!.category = 'selected-runtime'
    expect(suiteDataTransferManifestSchema.safeParse(runtimeWithWeakSnapshot).success).toBe(false)

    expect(suiteDataTransferManifestSchema.safeParse({ ...manifest, credentials: [] }).success).toBe(false)
  })

  it('binds data to one exact configuration release and accepts an empty selected dataset', () => {
    const emptyDatasetManifest: SuiteDataTransferManifest = {
      ...manifest,
      datasets: [{ ...manifest.datasets[0]!, recordCount: 0, byteCount: 0 }],
      files: [],
      totals: { datasetCount: 1, fileCount: 0, recordCount: 0, byteCount: 0 }
    }
    expect(suiteDataTransferManifestSchema.parse(emptyDatasetManifest)).toEqual(emptyDatasetManifest)

    const noDataManifest: SuiteDataTransferManifest = {
      ...manifest,
      datasets: [],
      files: [],
      totals: { datasetCount: 0, fileCount: 0, recordCount: 0, byteCount: 0 }
    }
    expect(suiteDataTransferManifestSchema.parse(noDataManifest)).toEqual(noDataManifest)

    const unbound = structuredClone(manifest) as unknown as { snapshot: Record<string, unknown> }
    delete unbound.snapshot.sourceRelease
    expect(suiteDataTransferManifestSchema.safeParse(unbound).success).toBe(false)
  })

  it('requires local record references to resolve to a declared dataset identity mapping', () => {
    const withReference = structuredClone(manifest)
    withReference.datasets[0]!.recordReferenceMappings = [
      {
        sourceFieldName: 'categoryId',
        targetFieldName: 'categoryId',
        referencedSourceApplicationId: uuidV7(2),
        referencedDatasetKey: 'mmoomm.seed.market-category',
        referencedSourceRecordIdField: 'id',
        missingReferenceBehavior: 'fail'
      }
    ]
    expect(suiteDataTransferManifestSchema.safeParse(withReference).success).toBe(false)

    withReference.datasets.push({
      ...structuredClone(withReference.datasets[0]!),
      datasetKey: 'mmoomm.seed.market-category',
      sourceDatasetId: uuidV7(8),
      recordReferenceMappings: [],
      recordCount: 0,
      byteCount: 0
    })
    withReference.totals.datasetCount = 2
    expect(suiteDataTransferManifestSchema.safeParse(withReference).success).toBe(true)
  })

  it('enforces dataset-specific record and byte limits from the host allowlist', () => {
    const restrictiveAllowlist = [{ ...allowlist[0]!, maxRecordCount: 1, maxByteCount: 10 }]
    const result = validateSuiteDataTransferManifestAllowlist(manifest, restrictiveAllowlist)

    expect(result.allowed).toBe(false)
    expect(result.violations).toEqual([
      { datasetKey: 'mmoomm.seed.market-catalog', code: 'record-limit-exceeded' },
      { datasetKey: 'mmoomm.seed.market-catalog', code: 'byte-limit-exceeded' }
    ])
  })
})
