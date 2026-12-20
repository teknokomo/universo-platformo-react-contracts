"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSuiteDataTransferManifestAllowlist = exports.validateSuiteDataTransferRecords = exports.suiteDataTransferAllowlistSchema = exports.suiteDataTransferManifestSchema = exports.suiteDataTransferReleaseBindingSchema = exports.suiteDataTransferRecordShapeSchema = exports.MAX_SUITE_DATA_TRANSFER_TOTAL_RECORDS = exports.MAX_SUITE_DATA_TRANSFER_DATASET_RECORDS = exports.MAX_SUITE_DATA_TRANSFER_FILE_RECORDS = exports.MAX_SUITE_DATA_TRANSFER_TOTAL_BYTES = exports.MAX_SUITE_DATA_TRANSFER_FILE_BYTES = exports.MAX_SUITE_DATA_TRANSFER_FILES = exports.MAX_SUITE_DATA_TRANSFER_DATASETS = exports.SUITE_DATA_TRANSFER_RECORD_FIELD_TYPES = exports.SUITE_DATA_TRANSFER_TARGET_OWNER_ROLES = exports.SUITE_DATA_TRANSFER_TARGET_SCOPES = exports.SUITE_DATA_TRANSFER_SCOPE_KINDS = exports.SUITE_DATA_TRANSFER_DATASET_CATEGORIES = exports.SUITE_DATA_TRANSFER_MANIFEST_VERSION = void 0;
const zod_1 = require("zod");
const source_lock_js_1 = require("../publication/source-lock.js");
exports.SUITE_DATA_TRANSFER_MANIFEST_VERSION = 1;
exports.SUITE_DATA_TRANSFER_DATASET_CATEGORIES = ['seed', 'selected-runtime'];
exports.SUITE_DATA_TRANSFER_SCOPE_KINDS = ['workspace', 'application', 'metahub'];
exports.SUITE_DATA_TRANSFER_TARGET_SCOPES = ['import-workspace', 'mapped-application', 'mapped-metahub'];
exports.SUITE_DATA_TRANSFER_TARGET_OWNER_ROLES = ['importing-principal', 'target-scope-owner'];
exports.SUITE_DATA_TRANSFER_RECORD_FIELD_TYPES = ['string', 'integer', 'number', 'boolean', 'uuid', 'uuidv7', 'date-time'];
exports.MAX_SUITE_DATA_TRANSFER_DATASETS = 256;
exports.MAX_SUITE_DATA_TRANSFER_FILES = 4_096;
exports.MAX_SUITE_DATA_TRANSFER_FILE_BYTES = 16 * 1024 * 1024;
exports.MAX_SUITE_DATA_TRANSFER_TOTAL_BYTES = 256 * 1024 * 1024;
exports.MAX_SUITE_DATA_TRANSFER_FILE_RECORDS = 100_000;
exports.MAX_SUITE_DATA_TRANSFER_DATASET_RECORDS = 250_000;
exports.MAX_SUITE_DATA_TRANSFER_TOTAL_RECORDS = 1_000_000;
const sha256Schema = zod_1.z.string().regex(/^[a-f0-9]{64}(?![\s\S])/u);
const stableKeySchema = zod_1.z
    .string()
    .regex(/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$(?![\s\S])/u)
    .max(160);
const schemaIdSchema = stableKeySchema;
const schemaVersionSchema = zod_1.z.number().int().min(1).max(Number.MAX_SAFE_INTEGER);
const recordFieldSchema = zod_1.z.string().regex(/^[A-Za-z][A-Za-z0-9_]{0,62}$(?![\s\S])/u);
const reservedRecordOwnerFields = new Set([
    'constructor',
    'prototype',
    'tostring',
    'valueof',
    'hasownproperty',
    'isprototypeof',
    'propertyisenumerable',
    'toprimitive',
    '__definegetter__',
    '__definesetter__',
    '__lookupgetter__',
    '__lookupsetter__'
]);
const recordOwnerFieldSchema = recordFieldSchema.refine((value) => !reservedRecordOwnerFields.has(value.toLowerCase()), 'Owner field must not use a reserved object property name');
const safeRecordFieldSchema = recordFieldSchema.refine((value) => !reservedRecordOwnerFields.has(value.toLowerCase()), 'Record field must not use a reserved object property name');
const suiteDataTransferRecordFieldSchema = zod_1.z
    .object({
    name: safeRecordFieldSchema,
    targetName: safeRecordFieldSchema,
    type: zod_1.z.enum(exports.SUITE_DATA_TRANSFER_RECORD_FIELD_TYPES),
    required: zod_1.z.boolean(),
    nullable: zod_1.z.boolean(),
    maxLength: zod_1.z.number().int().min(1).max(65_536).optional(),
    minimum: zod_1.z.number().optional(),
    maximum: zod_1.z.number().optional()
})
    .strict()
    .superRefine((field, context) => {
    const stringType = field.type === 'string' || field.type === 'date-time';
    const numericType = field.type === 'integer' || field.type === 'number';
    if (stringType && field.maxLength === undefined) {
        context.addIssue({ code: 'custom', path: ['maxLength'], message: 'String fields require a bounded maximum length' });
    }
    if (!stringType && field.maxLength !== undefined) {
        context.addIssue({ code: 'custom', path: ['maxLength'], message: 'Only string fields may declare a maximum length' });
    }
    if (!numericType && (field.minimum !== undefined || field.maximum !== undefined)) {
        context.addIssue({ code: 'custom', path: ['minimum'], message: 'Only numeric fields may declare numeric bounds' });
    }
    if (field.minimum !== undefined && field.maximum !== undefined && field.minimum > field.maximum) {
        context.addIssue({ code: 'custom', path: ['minimum'], message: 'Minimum must not exceed maximum' });
    }
});
exports.suiteDataTransferRecordShapeSchema = zod_1.z
    .object({
    fields: zod_1.z.array(suiteDataTransferRecordFieldSchema).min(1).max(256)
})
    .strict()
    .superRefine((shape, context) => {
    const sourceNames = new Set();
    const targetNames = new Set();
    shape.fields.forEach((field, index) => {
        const sourceName = field.name.toLowerCase();
        const targetName = field.targetName.toLowerCase();
        if (sourceNames.has(sourceName)) {
            context.addIssue({ code: 'custom', path: ['fields', index, 'name'], message: 'Record field names must be unique' });
        }
        if (targetNames.has(targetName)) {
            context.addIssue({ code: 'custom', path: ['fields', index, 'targetName'], message: 'Target record field names must be unique' });
        }
        sourceNames.add(sourceName);
        targetNames.add(targetName);
    });
});
const dataCategorySchema = zod_1.z.enum(exports.SUITE_DATA_TRANSFER_DATASET_CATEGORIES);
const sourceScopeKindSchema = zod_1.z.enum(exports.SUITE_DATA_TRANSFER_SCOPE_KINDS);
const targetScopeSchema = zod_1.z.enum(exports.SUITE_DATA_TRANSFER_TARGET_SCOPES);
const targetOwnerRoleSchema = zod_1.z.enum(exports.SUITE_DATA_TRANSFER_TARGET_OWNER_ROLES);
exports.suiteDataTransferReleaseBindingSchema = zod_1.z
    .object({
    releaseVersion: zod_1.z.string().min(1).max(160),
    sourceKind: zod_1.z.enum(['application', 'publication']),
    snapshotHash: sha256Schema
})
    .strict();
const suiteDataTransferSnapshotIdentitySchema = zod_1.z
    .object({
    snapshotId: source_lock_js_1.uuidV7IdentifierSchema,
    sourceApplicationId: source_lock_js_1.uuidV7IdentifierSchema,
    sourceSnapshotId: source_lock_js_1.uuidV7IdentifierSchema,
    sourceSnapshotSha256: sha256Schema,
    sourceRelease: exports.suiteDataTransferReleaseBindingSchema,
    capturedAt: zod_1.z.iso.datetime({ offset: true }),
    consistency: zod_1.z.enum(['repeatable-read', 'immutable-source-revision'])
})
    .strict();
const recordReferenceMappingSchema = zod_1.z
    .object({
    sourceFieldName: recordFieldSchema,
    targetFieldName: recordFieldSchema,
    referencedSourceApplicationId: source_lock_js_1.uuidV7IdentifierSchema,
    referencedDatasetKey: stableKeySchema,
    referencedSourceRecordIdField: recordFieldSchema,
    missingReferenceBehavior: zod_1.z.literal('fail')
})
    .strict();
const suiteDataTransferDatasetSchema = zod_1.z
    .object({
    datasetKey: stableKeySchema,
    category: dataCategorySchema,
    sourceDatasetId: source_lock_js_1.uuidV7IdentifierSchema,
    schema: zod_1.z
        .object({
        schemaId: schemaIdSchema,
        version: schemaVersionSchema,
        sha256: sha256Schema
    })
        .strict(),
    scopeMapping: zod_1.z
        .object({
        sourceScope: zod_1.z
            .object({
            id: source_lock_js_1.uuidV7IdentifierSchema,
            kind: sourceScopeKindSchema
        })
            .strict(),
        targetScope: targetScopeSchema
    })
        .strict(),
    recordOwnerFieldMapping: zod_1.z.union([
        zod_1.z
            .object({
            fieldName: recordOwnerFieldSchema,
            sourceOwnerScopeId: source_lock_js_1.uuidV7IdentifierSchema,
            targetOwnerRole: targetOwnerRoleSchema
        })
            .strict(),
        zod_1.z.null()
    ]),
    idRemapping: zod_1.z
        .object({
        strategy: zod_1.z.literal('persisted-import-operation-map'),
        sourceRecordIdField: recordFieldSchema,
        targetRecordIdField: recordFieldSchema,
        targetIdFormat: zod_1.z.literal('uuidv7'),
        mappingKey: zod_1.z.literal('snapshot-dataset-source-record'),
        retryBehavior: zod_1.z.literal('reuse-existing-map')
    })
        .strict(),
    recordReferenceMappings: zod_1.z.array(recordReferenceMappingSchema).max(256).default([]),
    recordCount: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_DATA_TRANSFER_DATASET_RECORDS),
    byteCount: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_DATA_TRANSFER_TOTAL_BYTES)
})
    .strict()
    .superRefine((dataset, context) => {
    const ownerMapping = dataset.recordOwnerFieldMapping;
    if (ownerMapping && ownerMapping.sourceOwnerScopeId !== dataset.scopeMapping.sourceScope.id) {
        context.addIssue({
            code: 'custom',
            path: ['recordOwnerFieldMapping', 'sourceOwnerScopeId'],
            message: 'Owner mapping must refer to the dataset source scope'
        });
    }
    if (ownerMapping &&
        (ownerMapping.fieldName === dataset.idRemapping.sourceRecordIdField ||
            ownerMapping.fieldName === dataset.idRemapping.targetRecordIdField)) {
        context.addIssue({
            code: 'custom',
            path: ['recordOwnerFieldMapping', 'fieldName'],
            message: 'Owner mapping field must be distinct from record identity fields'
        });
    }
    const sourceReferenceFields = new Set();
    const targetReferenceFields = new Set();
    dataset.recordReferenceMappings.forEach((mapping, index) => {
        if (mapping.sourceFieldName === dataset.idRemapping.sourceRecordIdField ||
            mapping.targetFieldName === dataset.idRemapping.targetRecordIdField ||
            (ownerMapping && (mapping.sourceFieldName === ownerMapping.fieldName || mapping.targetFieldName === ownerMapping.fieldName))) {
            context.addIssue({
                code: 'custom',
                path: ['recordReferenceMappings', index],
                message: 'Reference mapping fields must be distinct from identity and owner fields'
            });
        }
        if (sourceReferenceFields.has(mapping.sourceFieldName)) {
            context.addIssue({
                code: 'custom',
                path: ['recordReferenceMappings', index, 'sourceFieldName'],
                message: 'Source reference fields must be unique within a dataset'
            });
        }
        if (targetReferenceFields.has(mapping.targetFieldName)) {
            context.addIssue({
                code: 'custom',
                path: ['recordReferenceMappings', index, 'targetFieldName'],
                message: 'Target reference fields must be unique within a dataset'
            });
        }
        sourceReferenceFields.add(mapping.sourceFieldName);
        targetReferenceFields.add(mapping.targetFieldName);
    });
});
const suiteDataTransferFileSchema = zod_1.z
    .object({
    path: source_lock_js_1.publishedSourcePathSchema.refine((value) => value.startsWith('data/') && value.endsWith('.jsonl'), {
        message: 'Data files must use a safe data/*.jsonl path'
    }),
    kind: zod_1.z.literal('jsonl-dataset'),
    format: zod_1.z.literal('jsonl'),
    encoding: zod_1.z.literal('utf-8'),
    datasetKey: stableKeySchema,
    sourceDatasetId: source_lock_js_1.uuidV7IdentifierSchema,
    sourceDataFileId: source_lock_js_1.uuidV7IdentifierSchema,
    size: zod_1.z.number().int().min(1).max(exports.MAX_SUITE_DATA_TRANSFER_FILE_BYTES),
    sha256: sha256Schema,
    recordCount: zod_1.z.number().int().min(1).max(exports.MAX_SUITE_DATA_TRANSFER_FILE_RECORDS)
})
    .strict();
const suiteDataTransferTotalsSchema = zod_1.z
    .object({
    datasetCount: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_DATA_TRANSFER_DATASETS),
    fileCount: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_DATA_TRANSFER_FILES),
    recordCount: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_DATA_TRANSFER_TOTAL_RECORDS),
    byteCount: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_DATA_TRANSFER_TOTAL_BYTES)
})
    .strict();
exports.suiteDataTransferManifestSchema = zod_1.z
    .object({
    dataTransferVersion: zod_1.z.literal(exports.SUITE_DATA_TRANSFER_MANIFEST_VERSION),
    snapshot: suiteDataTransferSnapshotIdentitySchema,
    datasets: zod_1.z.array(suiteDataTransferDatasetSchema).max(exports.MAX_SUITE_DATA_TRANSFER_DATASETS),
    files: zod_1.z.array(suiteDataTransferFileSchema).max(exports.MAX_SUITE_DATA_TRANSFER_FILES),
    totals: suiteDataTransferTotalsSchema
})
    .strict()
    .superRefine((manifest, context) => {
    if (manifest.datasets.some((dataset) => dataset.category === 'selected-runtime') &&
        manifest.snapshot.consistency !== 'repeatable-read') {
        context.addIssue({
            code: 'custom',
            path: ['snapshot', 'consistency'],
            message: 'Selected runtime datasets require a repeatable-read snapshot'
        });
    }
    const datasetsByKey = new Map();
    const sourceDatasetIds = new Set();
    manifest.datasets.forEach((dataset, index) => {
        if (datasetsByKey.has(dataset.datasetKey)) {
            context.addIssue({ code: 'custom', path: ['datasets', index, 'datasetKey'], message: 'Dataset keys must be unique' });
        }
        if (sourceDatasetIds.has(dataset.sourceDatasetId)) {
            context.addIssue({
                code: 'custom',
                path: ['datasets', index, 'sourceDatasetId'],
                message: 'Source dataset IDs must be unique'
            });
        }
        datasetsByKey.set(dataset.datasetKey, dataset);
        sourceDatasetIds.add(dataset.sourceDatasetId);
    });
    const filePaths = new Set();
    const caseFoldedPaths = new Set();
    const sourceFileIds = new Set();
    const fileTotals = new Map();
    let totalBytes = 0;
    let totalRecords = 0;
    manifest.files.forEach((file, index) => {
        const dataset = datasetsByKey.get(file.datasetKey);
        if (!dataset) {
            context.addIssue({ code: 'custom', path: ['files', index, 'datasetKey'], message: 'File references an unknown dataset' });
        }
        else if (dataset.sourceDatasetId !== file.sourceDatasetId) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'sourceDatasetId'],
                message: 'File source dataset ID must match its dataset declaration'
            });
        }
        if (filePaths.has(file.path)) {
            context.addIssue({ code: 'custom', path: ['files', index, 'path'], message: 'Data file paths must be unique' });
        }
        const caseFoldedPath = file.path.toLowerCase();
        if (caseFoldedPaths.has(caseFoldedPath)) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'path'],
                message: 'Data file paths must not collide on case-insensitive filesystems'
            });
        }
        if (sourceFileIds.has(file.sourceDataFileId)) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'sourceDataFileId'],
                message: 'Source data file IDs must be unique'
            });
        }
        filePaths.add(file.path);
        caseFoldedPaths.add(caseFoldedPath);
        sourceFileIds.add(file.sourceDataFileId);
        totalBytes += file.size;
        totalRecords += file.recordCount;
        if (!Number.isSafeInteger(totalBytes) || totalBytes > exports.MAX_SUITE_DATA_TRANSFER_TOTAL_BYTES) {
            context.addIssue({ code: 'custom', path: ['files', index, 'size'], message: 'Data transfer exceeds the total byte limit' });
        }
        if (!Number.isSafeInteger(totalRecords) || totalRecords > exports.MAX_SUITE_DATA_TRANSFER_TOTAL_RECORDS) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'recordCount'],
                message: 'Data transfer exceeds the total record limit'
            });
        }
        const current = fileTotals.get(file.datasetKey) ?? { bytes: 0, records: 0, files: 0 };
        current.bytes += file.size;
        current.records += file.recordCount;
        current.files += 1;
        fileTotals.set(file.datasetKey, current);
    });
    manifest.datasets.forEach((dataset, index) => {
        const totals = fileTotals.get(dataset.datasetKey);
        if (!totals) {
            if (dataset.recordCount !== 0 || dataset.byteCount !== 0) {
                context.addIssue({
                    code: 'custom',
                    path: ['datasets', index],
                    message: 'A dataset without data files must declare zero records and bytes'
                });
            }
            return;
        }
        if (totals.bytes !== dataset.byteCount) {
            context.addIssue({
                code: 'custom',
                path: ['datasets', index, 'byteCount'],
                message: 'Dataset byte count must equal its file sizes'
            });
        }
        if (totals.records !== dataset.recordCount) {
            context.addIssue({
                code: 'custom',
                path: ['datasets', index, 'recordCount'],
                message: 'Dataset record count must equal its file record counts'
            });
        }
    });
    manifest.datasets.forEach((dataset, datasetIndex) => {
        dataset.recordReferenceMappings.forEach((mapping, mappingIndex) => {
            if (mapping.referencedSourceApplicationId !== manifest.snapshot.sourceApplicationId)
                return;
            const referencedDataset = datasetsByKey.get(mapping.referencedDatasetKey);
            if (!referencedDataset) {
                context.addIssue({
                    code: 'custom',
                    path: ['datasets', datasetIndex, 'recordReferenceMappings', mappingIndex, 'referencedDatasetKey'],
                    message: 'A same-application reference must point to a declared dataset'
                });
                return;
            }
            if (referencedDataset.idRemapping.sourceRecordIdField !== mapping.referencedSourceRecordIdField) {
                context.addIssue({
                    code: 'custom',
                    path: ['datasets', datasetIndex, 'recordReferenceMappings', mappingIndex, 'referencedSourceRecordIdField'],
                    message: 'A reference must use the referenced dataset source identity field'
                });
            }
        });
    });
    if (manifest.totals.datasetCount !== manifest.datasets.length) {
        context.addIssue({ code: 'custom', path: ['totals', 'datasetCount'], message: 'Declared dataset count must match the dataset list' });
    }
    if (manifest.totals.fileCount !== manifest.files.length) {
        context.addIssue({ code: 'custom', path: ['totals', 'fileCount'], message: 'Declared file count must match the file list' });
    }
    if (manifest.totals.recordCount !== totalRecords) {
        context.addIssue({
            code: 'custom',
            path: ['totals', 'recordCount'],
            message: 'Declared record count must match the file record counts'
        });
    }
    if (manifest.totals.byteCount !== totalBytes) {
        context.addIssue({ code: 'custom', path: ['totals', 'byteCount'], message: 'Declared byte count must match the file sizes' });
    }
});
const suiteDataTransferAllowlistEntrySchema = zod_1.z
    .object({
    datasetKey: stableKeySchema,
    category: dataCategorySchema,
    schema: zod_1.z
        .object({
        schemaId: schemaIdSchema,
        version: schemaVersionSchema,
        sha256: sha256Schema
    })
        .strict(),
    recordSchema: exports.suiteDataTransferRecordShapeSchema,
    allowedSourceScopeKinds: zod_1.z.array(sourceScopeKindSchema).min(1).max(exports.SUITE_DATA_TRANSFER_SCOPE_KINDS.length),
    allowedTargetScopes: zod_1.z.array(targetScopeSchema).min(1).max(exports.SUITE_DATA_TRANSFER_TARGET_SCOPES.length),
    allowedTargetOwnerRoles: zod_1.z.array(targetOwnerRoleSchema).min(1).max(exports.SUITE_DATA_TRANSFER_TARGET_OWNER_ROLES.length),
    allowOwnerlessRecords: zod_1.z.boolean(),
    maxRecordCount: zod_1.z.number().int().min(1).max(exports.MAX_SUITE_DATA_TRANSFER_DATASET_RECORDS),
    maxByteCount: zod_1.z.number().int().min(1).max(exports.MAX_SUITE_DATA_TRANSFER_TOTAL_BYTES)
})
    .strict();
exports.suiteDataTransferAllowlistSchema = zod_1.z
    .array(suiteDataTransferAllowlistEntrySchema)
    .min(1)
    .max(exports.MAX_SUITE_DATA_TRANSFER_DATASETS)
    .superRefine((entries, context) => {
    const keys = new Set();
    entries.forEach((entry, index) => {
        if (keys.has(entry.datasetKey)) {
            context.addIssue({ code: 'custom', path: [index, 'datasetKey'], message: 'Allowlist dataset keys must be unique' });
        }
        keys.add(entry.datasetKey);
    });
});
const MAX_SUITE_DATA_TRANSFER_RECORD_VALIDATION_VIOLATIONS = 1_000;
const uuidSchema = zod_1.z.uuid();
const dateTimeSchema = zod_1.z.iso.datetime({ offset: true });
const recordValueMatchesField = (value, field) => {
    if (value === null)
        return field.nullable;
    switch (field.type) {
        case 'string':
            return typeof value === 'string' && value.length <= (field.maxLength ?? 0);
        case 'date-time':
            return typeof value === 'string' && value.length <= (field.maxLength ?? 0) && dateTimeSchema.safeParse(value).success;
        case 'integer':
            return typeof value === 'number' && Number.isSafeInteger(value);
        case 'number':
            return typeof value === 'number' && Number.isFinite(value);
        case 'boolean':
            return typeof value === 'boolean';
        case 'uuid':
            return typeof value === 'string' && uuidSchema.safeParse(value).success;
        case 'uuidv7':
            return typeof value === 'string' && source_lock_js_1.uuidV7IdentifierSchema.safeParse(value).success;
    }
};
/** Validates uploaded JSONL records against the exact record shape carried by a trusted product allowlist. */
const validateSuiteDataTransferRecords = (recordsInput, recordSchemaInput) => {
    const parsedSchema = exports.suiteDataTransferRecordShapeSchema.safeParse(recordSchemaInput);
    if (!parsedSchema.success) {
        return { valid: false, violations: [{ recordIndex: 0, code: 'invalid-record-schema' }] };
    }
    if (!Array.isArray(recordsInput))
        return { valid: false, violations: [{ recordIndex: 0, code: 'records-not-array' }] };
    if (recordsInput.length > exports.MAX_SUITE_DATA_TRANSFER_DATASET_RECORDS) {
        return { valid: false, violations: [{ recordIndex: -1, code: 'record-validation-limit-exceeded' }] };
    }
    const fields = parsedSchema.data.fields;
    const fieldByName = new Map(fields.map((field) => [field.name, field]));
    const violations = [];
    const addViolation = (violation) => {
        if (violations.length >= MAX_SUITE_DATA_TRANSFER_RECORD_VALIDATION_VIOLATIONS)
            return false;
        violations.push(violation);
        return true;
    };
    for (const [recordIndex, value] of recordsInput.entries()) {
        if (value === null || typeof value !== 'object' || Array.isArray(value)) {
            if (!addViolation({ recordIndex, code: 'record-not-object' }))
                break;
            continue;
        }
        const record = value;
        for (const fieldName of Object.keys(record)) {
            if (!fieldByName.has(fieldName) && !addViolation({ recordIndex, code: 'record-unknown-field' }))
                break;
        }
        if (violations.length >= MAX_SUITE_DATA_TRANSFER_RECORD_VALIDATION_VIOLATIONS)
            break;
        for (const field of fields) {
            const hasField = Object.prototype.hasOwnProperty.call(record, field.name);
            if (!hasField) {
                if (field.required && !addViolation({ recordIndex, fieldName: field.name, code: 'record-missing-required-field' }))
                    break;
                continue;
            }
            const fieldValue = record[field.name];
            if (fieldValue === null) {
                if (!field.nullable && !addViolation({ recordIndex, fieldName: field.name, code: 'record-null-not-allowed' }))
                    break;
                continue;
            }
            if ((field.type === 'string' || field.type === 'date-time') && typeof fieldValue === 'string') {
                if (fieldValue.length > (field.maxLength ?? 0)) {
                    if (!addViolation({ recordIndex, fieldName: field.name, code: 'record-field-length-exceeded' }))
                        break;
                    continue;
                }
            }
            if ((field.type === 'integer' || field.type === 'number') &&
                typeof fieldValue === 'number' &&
                ((field.minimum !== undefined && fieldValue < field.minimum) || (field.maximum !== undefined && fieldValue > field.maximum))) {
                if (!addViolation({ recordIndex, fieldName: field.name, code: 'record-field-out-of-range' }))
                    break;
                continue;
            }
            if (!recordValueMatchesField(fieldValue, field)) {
                if (!addViolation({ recordIndex, fieldName: field.name, code: 'record-field-type-mismatch' }))
                    break;
            }
        }
        if (violations.length >= MAX_SUITE_DATA_TRANSFER_RECORD_VALIDATION_VIOLATIONS)
            break;
    }
    if (violations.length >= MAX_SUITE_DATA_TRANSFER_RECORD_VALIDATION_VIOLATIONS) {
        violations[violations.length - 1] = { recordIndex: -1, code: 'record-validation-limit-exceeded' };
    }
    return { valid: violations.length === 0, violations };
};
exports.validateSuiteDataTransferRecords = validateSuiteDataTransferRecords;
const validateSuiteDataTransferManifestAllowlist = (manifestInput, allowlistInput) => {
    const parsedManifest = exports.suiteDataTransferManifestSchema.safeParse(manifestInput);
    if (!parsedManifest.success)
        return { allowed: false, violations: [{ code: 'invalid-manifest' }] };
    const parsedAllowlist = exports.suiteDataTransferAllowlistSchema.safeParse(allowlistInput);
    if (!parsedAllowlist.success)
        return { allowed: false, violations: [{ code: 'invalid-allowlist' }] };
    const allowlistByKey = new Map(parsedAllowlist.data.map((entry) => [entry.datasetKey, entry]));
    const violations = [];
    parsedManifest.data.datasets.forEach((dataset) => {
        const allowlisted = allowlistByKey.get(dataset.datasetKey);
        if (!allowlisted) {
            violations.push({ datasetKey: dataset.datasetKey, code: 'dataset-not-allowlisted' });
            return;
        }
        if (dataset.category !== allowlisted.category ||
            dataset.schema.schemaId !== allowlisted.schema.schemaId ||
            dataset.schema.version !== allowlisted.schema.version ||
            dataset.schema.sha256 !== allowlisted.schema.sha256) {
            violations.push({ datasetKey: dataset.datasetKey, code: 'dataset-definition-mismatch' });
        }
        const recordFields = new Map(allowlisted.recordSchema.fields.map((field) => [field.name, field]));
        const identityField = recordFields.get(dataset.idRemapping.sourceRecordIdField);
        if (!identityField ||
            identityField.type !== 'uuidv7' ||
            identityField.targetName !== dataset.idRemapping.targetRecordIdField ||
            !identityField.required ||
            identityField.nullable) {
            violations.push({ datasetKey: dataset.datasetKey, code: 'record-schema-mapping-mismatch' });
        }
        const ownerField = dataset.recordOwnerFieldMapping ? recordFields.get(dataset.recordOwnerFieldMapping.fieldName) : null;
        if (dataset.recordOwnerFieldMapping &&
            (!ownerField ||
                !['string', 'uuid', 'uuidv7'].includes(ownerField.type) ||
                ownerField.targetName !== ownerField.name ||
                !ownerField.required ||
                ownerField.nullable)) {
            violations.push({ datasetKey: dataset.datasetKey, code: 'record-schema-mapping-mismatch' });
        }
        for (const mapping of dataset.recordReferenceMappings) {
            const referenceField = recordFields.get(mapping.sourceFieldName);
            if (!referenceField || referenceField.type !== 'uuidv7' || referenceField.targetName !== mapping.targetFieldName) {
                violations.push({ datasetKey: dataset.datasetKey, code: 'record-schema-mapping-mismatch' });
                break;
            }
        }
        if (!allowlisted.allowedSourceScopeKinds.includes(dataset.scopeMapping.sourceScope.kind)) {
            violations.push({ datasetKey: dataset.datasetKey, code: 'source-scope-not-allowlisted' });
        }
        if (!allowlisted.allowedTargetScopes.includes(dataset.scopeMapping.targetScope)) {
            violations.push({ datasetKey: dataset.datasetKey, code: 'target-scope-not-allowlisted' });
        }
        if (dataset.recordOwnerFieldMapping === null) {
            if (!allowlisted.allowOwnerlessRecords) {
                violations.push({ datasetKey: dataset.datasetKey, code: 'owner-mapping-policy-mismatch' });
            }
        }
        else if (!allowlisted.allowedTargetOwnerRoles.includes(dataset.recordOwnerFieldMapping.targetOwnerRole)) {
            violations.push({ datasetKey: dataset.datasetKey, code: 'target-owner-role-not-allowlisted' });
        }
        if (dataset.recordCount > allowlisted.maxRecordCount) {
            violations.push({ datasetKey: dataset.datasetKey, code: 'record-limit-exceeded' });
        }
        if (dataset.byteCount > allowlisted.maxByteCount) {
            violations.push({ datasetKey: dataset.datasetKey, code: 'byte-limit-exceeded' });
        }
    });
    return { allowed: violations.length === 0, violations };
};
exports.validateSuiteDataTransferManifestAllowlist = validateSuiteDataTransferManifestAllowlist;
