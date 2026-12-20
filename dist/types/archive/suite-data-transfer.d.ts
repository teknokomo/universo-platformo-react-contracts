import { z } from 'zod';
export declare const SUITE_DATA_TRANSFER_MANIFEST_VERSION: 1;
export declare const SUITE_DATA_TRANSFER_DATASET_CATEGORIES: readonly ["seed", "selected-runtime"];
export declare const SUITE_DATA_TRANSFER_SCOPE_KINDS: readonly ["workspace", "application", "metahub"];
export declare const SUITE_DATA_TRANSFER_TARGET_SCOPES: readonly ["import-workspace", "mapped-application", "mapped-metahub"];
export declare const SUITE_DATA_TRANSFER_TARGET_OWNER_ROLES: readonly ["importing-principal", "target-scope-owner"];
export declare const SUITE_DATA_TRANSFER_RECORD_FIELD_TYPES: readonly ["string", "integer", "number", "boolean", "uuid", "uuidv7", "date-time"];
export declare const MAX_SUITE_DATA_TRANSFER_DATASETS = 256;
export declare const MAX_SUITE_DATA_TRANSFER_FILES = 4096;
export declare const MAX_SUITE_DATA_TRANSFER_FILE_BYTES: number;
export declare const MAX_SUITE_DATA_TRANSFER_TOTAL_BYTES: number;
export declare const MAX_SUITE_DATA_TRANSFER_FILE_RECORDS = 100000;
export declare const MAX_SUITE_DATA_TRANSFER_DATASET_RECORDS = 250000;
export declare const MAX_SUITE_DATA_TRANSFER_TOTAL_RECORDS = 1000000;
export declare const suiteDataTransferRecordShapeSchema: z.ZodObject<{
    fields: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        targetName: z.ZodString;
        type: z.ZodEnum<{
            string: "string";
            number: "number";
            boolean: "boolean";
            uuid: "uuid";
            integer: "integer";
            uuidv7: "uuidv7";
            "date-time": "date-time";
        }>;
        required: z.ZodBoolean;
        nullable: z.ZodBoolean;
        maxLength: z.ZodOptional<z.ZodNumber>;
        minimum: z.ZodOptional<z.ZodNumber>;
        maximum: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export declare const suiteDataTransferReleaseBindingSchema: z.ZodObject<{
    releaseVersion: z.ZodString;
    sourceKind: z.ZodEnum<{
        application: "application";
        publication: "publication";
    }>;
    snapshotHash: z.ZodString;
}, z.core.$strict>;
declare const suiteDataTransferDatasetSchema: z.ZodObject<{
    datasetKey: z.ZodString;
    category: z.ZodEnum<{
        seed: "seed";
        "selected-runtime": "selected-runtime";
    }>;
    sourceDatasetId: z.ZodString;
    schema: z.ZodObject<{
        schemaId: z.ZodString;
        version: z.ZodNumber;
        sha256: z.ZodString;
    }, z.core.$strict>;
    scopeMapping: z.ZodObject<{
        sourceScope: z.ZodObject<{
            id: z.ZodString;
            kind: z.ZodEnum<{
                workspace: "workspace";
                metahub: "metahub";
                application: "application";
            }>;
        }, z.core.$strict>;
        targetScope: z.ZodEnum<{
            "import-workspace": "import-workspace";
            "mapped-application": "mapped-application";
            "mapped-metahub": "mapped-metahub";
        }>;
    }, z.core.$strict>;
    recordOwnerFieldMapping: z.ZodUnion<readonly [z.ZodObject<{
        fieldName: z.ZodString;
        sourceOwnerScopeId: z.ZodString;
        targetOwnerRole: z.ZodEnum<{
            "importing-principal": "importing-principal";
            "target-scope-owner": "target-scope-owner";
        }>;
    }, z.core.$strict>, z.ZodNull]>;
    idRemapping: z.ZodObject<{
        strategy: z.ZodLiteral<"persisted-import-operation-map">;
        sourceRecordIdField: z.ZodString;
        targetRecordIdField: z.ZodString;
        targetIdFormat: z.ZodLiteral<"uuidv7">;
        mappingKey: z.ZodLiteral<"snapshot-dataset-source-record">;
        retryBehavior: z.ZodLiteral<"reuse-existing-map">;
    }, z.core.$strict>;
    recordReferenceMappings: z.ZodDefault<z.ZodArray<z.ZodObject<{
        sourceFieldName: z.ZodString;
        targetFieldName: z.ZodString;
        referencedSourceApplicationId: z.ZodString;
        referencedDatasetKey: z.ZodString;
        referencedSourceRecordIdField: z.ZodString;
        missingReferenceBehavior: z.ZodLiteral<"fail">;
    }, z.core.$strict>>>;
    recordCount: z.ZodNumber;
    byteCount: z.ZodNumber;
}, z.core.$strict>;
export declare const suiteDataTransferManifestSchema: z.ZodObject<{
    dataTransferVersion: z.ZodLiteral<1>;
    snapshot: z.ZodObject<{
        snapshotId: z.ZodString;
        sourceApplicationId: z.ZodString;
        sourceSnapshotId: z.ZodString;
        sourceSnapshotSha256: z.ZodString;
        sourceRelease: z.ZodObject<{
            releaseVersion: z.ZodString;
            sourceKind: z.ZodEnum<{
                application: "application";
                publication: "publication";
            }>;
            snapshotHash: z.ZodString;
        }, z.core.$strict>;
        capturedAt: z.ZodISODateTime;
        consistency: z.ZodEnum<{
            "repeatable-read": "repeatable-read";
            "immutable-source-revision": "immutable-source-revision";
        }>;
    }, z.core.$strict>;
    datasets: z.ZodArray<z.ZodObject<{
        datasetKey: z.ZodString;
        category: z.ZodEnum<{
            seed: "seed";
            "selected-runtime": "selected-runtime";
        }>;
        sourceDatasetId: z.ZodString;
        schema: z.ZodObject<{
            schemaId: z.ZodString;
            version: z.ZodNumber;
            sha256: z.ZodString;
        }, z.core.$strict>;
        scopeMapping: z.ZodObject<{
            sourceScope: z.ZodObject<{
                id: z.ZodString;
                kind: z.ZodEnum<{
                    workspace: "workspace";
                    metahub: "metahub";
                    application: "application";
                }>;
            }, z.core.$strict>;
            targetScope: z.ZodEnum<{
                "import-workspace": "import-workspace";
                "mapped-application": "mapped-application";
                "mapped-metahub": "mapped-metahub";
            }>;
        }, z.core.$strict>;
        recordOwnerFieldMapping: z.ZodUnion<readonly [z.ZodObject<{
            fieldName: z.ZodString;
            sourceOwnerScopeId: z.ZodString;
            targetOwnerRole: z.ZodEnum<{
                "importing-principal": "importing-principal";
                "target-scope-owner": "target-scope-owner";
            }>;
        }, z.core.$strict>, z.ZodNull]>;
        idRemapping: z.ZodObject<{
            strategy: z.ZodLiteral<"persisted-import-operation-map">;
            sourceRecordIdField: z.ZodString;
            targetRecordIdField: z.ZodString;
            targetIdFormat: z.ZodLiteral<"uuidv7">;
            mappingKey: z.ZodLiteral<"snapshot-dataset-source-record">;
            retryBehavior: z.ZodLiteral<"reuse-existing-map">;
        }, z.core.$strict>;
        recordReferenceMappings: z.ZodDefault<z.ZodArray<z.ZodObject<{
            sourceFieldName: z.ZodString;
            targetFieldName: z.ZodString;
            referencedSourceApplicationId: z.ZodString;
            referencedDatasetKey: z.ZodString;
            referencedSourceRecordIdField: z.ZodString;
            missingReferenceBehavior: z.ZodLiteral<"fail">;
        }, z.core.$strict>>>;
        recordCount: z.ZodNumber;
        byteCount: z.ZodNumber;
    }, z.core.$strict>>;
    files: z.ZodArray<z.ZodObject<{
        path: z.ZodString;
        kind: z.ZodLiteral<"jsonl-dataset">;
        format: z.ZodLiteral<"jsonl">;
        encoding: z.ZodLiteral<"utf-8">;
        datasetKey: z.ZodString;
        sourceDatasetId: z.ZodString;
        sourceDataFileId: z.ZodString;
        size: z.ZodNumber;
        sha256: z.ZodString;
        recordCount: z.ZodNumber;
    }, z.core.$strict>>;
    totals: z.ZodObject<{
        datasetCount: z.ZodNumber;
        fileCount: z.ZodNumber;
        recordCount: z.ZodNumber;
        byteCount: z.ZodNumber;
    }, z.core.$strict>;
}, z.core.$strict>;
export declare const suiteDataTransferAllowlistSchema: z.ZodArray<z.ZodObject<{
    datasetKey: z.ZodString;
    category: z.ZodEnum<{
        seed: "seed";
        "selected-runtime": "selected-runtime";
    }>;
    schema: z.ZodObject<{
        schemaId: z.ZodString;
        version: z.ZodNumber;
        sha256: z.ZodString;
    }, z.core.$strict>;
    recordSchema: z.ZodObject<{
        fields: z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            targetName: z.ZodString;
            type: z.ZodEnum<{
                string: "string";
                number: "number";
                boolean: "boolean";
                uuid: "uuid";
                integer: "integer";
                uuidv7: "uuidv7";
                "date-time": "date-time";
            }>;
            required: z.ZodBoolean;
            nullable: z.ZodBoolean;
            maxLength: z.ZodOptional<z.ZodNumber>;
            minimum: z.ZodOptional<z.ZodNumber>;
            maximum: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
    allowedSourceScopeKinds: z.ZodArray<z.ZodEnum<{
        workspace: "workspace";
        metahub: "metahub";
        application: "application";
    }>>;
    allowedTargetScopes: z.ZodArray<z.ZodEnum<{
        "import-workspace": "import-workspace";
        "mapped-application": "mapped-application";
        "mapped-metahub": "mapped-metahub";
    }>>;
    allowedTargetOwnerRoles: z.ZodArray<z.ZodEnum<{
        "importing-principal": "importing-principal";
        "target-scope-owner": "target-scope-owner";
    }>>;
    allowOwnerlessRecords: z.ZodBoolean;
    maxRecordCount: z.ZodNumber;
    maxByteCount: z.ZodNumber;
}, z.core.$strict>>;
export type SuiteDataTransferManifest = z.infer<typeof suiteDataTransferManifestSchema>;
export type SuiteDataTransferDataset = z.infer<typeof suiteDataTransferDatasetSchema>;
export type SuiteDataTransferAllowlist = z.infer<typeof suiteDataTransferAllowlistSchema>;
export type SuiteDataTransferRecordShape = z.infer<typeof suiteDataTransferRecordShapeSchema>;
export type SuiteDataTransferRecordFieldType = (typeof SUITE_DATA_TRANSFER_RECORD_FIELD_TYPES)[number];
export type SuiteDataTransferReleaseBinding = z.infer<typeof suiteDataTransferReleaseBindingSchema>;
export type SuiteDataTransferAllowlistViolationCode = 'invalid-manifest' | 'invalid-allowlist' | 'dataset-not-allowlisted' | 'dataset-definition-mismatch' | 'source-scope-not-allowlisted' | 'target-scope-not-allowlisted' | 'target-owner-role-not-allowlisted' | 'owner-mapping-policy-mismatch' | 'record-limit-exceeded' | 'byte-limit-exceeded' | 'record-schema-mapping-mismatch';
export type SuiteDataTransferAllowlistViolation = {
    datasetKey?: string;
    code: SuiteDataTransferAllowlistViolationCode;
};
export type SuiteDataTransferAllowlistCheck = {
    allowed: boolean;
    violations: SuiteDataTransferAllowlistViolation[];
};
export type SuiteDataTransferRecordViolationCode = 'invalid-record-schema' | 'records-not-array' | 'record-not-object' | 'record-unknown-field' | 'record-missing-required-field' | 'record-null-not-allowed' | 'record-field-type-mismatch' | 'record-field-length-exceeded' | 'record-field-out-of-range' | 'record-validation-limit-exceeded';
export type SuiteDataTransferRecordViolation = {
    recordIndex: number;
    fieldName?: string;
    code: SuiteDataTransferRecordViolationCode;
};
export type SuiteDataTransferRecordValidation = {
    valid: boolean;
    violations: SuiteDataTransferRecordViolation[];
};
/** Validates uploaded JSONL records against the exact record shape carried by a trusted product allowlist. */
export declare const validateSuiteDataTransferRecords: (recordsInput: unknown, recordSchemaInput: unknown) => SuiteDataTransferRecordValidation;
export declare const validateSuiteDataTransferManifestAllowlist: (manifestInput: unknown, allowlistInput: unknown) => SuiteDataTransferAllowlistCheck;
export {};
