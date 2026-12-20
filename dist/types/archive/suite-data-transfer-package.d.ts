import { z } from 'zod';
import { type SuiteDataTransferReleaseBinding } from './suite-data-transfer.js';
export declare const SUITE_DATA_TRANSFER_PACKAGE_VERSION: 1;
export declare const SUITE_DATA_TRANSFER_PACKAGE_MANIFEST_PATH: "manifest.json";
export declare const SUITE_DATA_TRANSFER_PACKAGE_CONFIGURATION_PATH: "configuration/suite-export.zip";
export declare const MAX_SUITE_DATA_TRANSFER_PACKAGE_APPLICATIONS = 1000;
export declare const MAX_SUITE_DATA_TRANSFER_PACKAGE_DATA_FILES = 4096;
export declare const MAX_SUITE_DATA_TRANSFER_PACKAGE_FILES: number;
export declare const MAX_SUITE_DATA_TRANSFER_PACKAGE_MANIFEST_BYTES: number;
export declare const MAX_SUITE_DATA_TRANSFER_PACKAGE_DATA_MANIFEST_BYTES: number;
export declare const MAX_SUITE_DATA_TRANSFER_PACKAGE_UNCOMPRESSED_BYTES: number;
export declare const MAX_SUITE_DATA_TRANSFER_PACKAGE_COMPRESSED_BYTES: number;
declare const suiteDataTransferPackageFileSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    path: z.ZodLiteral<"configuration/suite-export.zip">;
    kind: z.ZodLiteral<"configuration-suite-archive-v1">;
    size: z.ZodNumber;
    compressedSize: z.ZodNumber;
    sha256: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    path: z.ZodString;
    kind: z.ZodLiteral<"data-transfer-manifest-v1">;
    sourceApplicationId: z.ZodString;
    size: z.ZodNumber;
    compressedSize: z.ZodNumber;
    sha256: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    path: z.ZodString;
    kind: z.ZodLiteral<"jsonl-dataset">;
    sourceApplicationId: z.ZodString;
    datasetKey: z.ZodString;
    sourceDatasetId: z.ZodString;
    sourceDataFileId: z.ZodString;
    size: z.ZodNumber;
    compressedSize: z.ZodNumber;
    sha256: z.ZodString;
    recordCount: z.ZodNumber;
}, z.core.$strict>], "kind">;
declare const suiteDataTransferPackageApplicationSchema: z.ZodObject<{
    sourceApplicationId: z.ZodString;
    manifestPath: z.ZodString;
    sourceRelease: z.ZodObject<{
        releaseVersion: z.ZodString;
        sourceKind: z.ZodEnum<{
            application: "application";
            publication: "publication";
        }>;
        snapshotHash: z.ZodString;
    }, z.core.$strict>;
    sourceSnapshot: z.ZodObject<{
        snapshotId: z.ZodString;
        sourceSnapshotId: z.ZodString;
        sourceSnapshotSha256: z.ZodString;
        consistency: z.ZodEnum<{
            "repeatable-read": "repeatable-read";
            "immutable-source-revision": "immutable-source-revision";
        }>;
    }, z.core.$strict>;
}, z.core.$strict>;
export declare const suiteDataTransferPackageSchema: z.ZodObject<{
    packageVersion: z.ZodLiteral<1>;
    applications: z.ZodArray<z.ZodObject<{
        sourceApplicationId: z.ZodString;
        manifestPath: z.ZodString;
        sourceRelease: z.ZodObject<{
            releaseVersion: z.ZodString;
            sourceKind: z.ZodEnum<{
                application: "application";
                publication: "publication";
            }>;
            snapshotHash: z.ZodString;
        }, z.core.$strict>;
        sourceSnapshot: z.ZodObject<{
            snapshotId: z.ZodString;
            sourceSnapshotId: z.ZodString;
            sourceSnapshotSha256: z.ZodString;
            consistency: z.ZodEnum<{
                "repeatable-read": "repeatable-read";
                "immutable-source-revision": "immutable-source-revision";
            }>;
        }, z.core.$strict>;
    }, z.core.$strict>>;
    files: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        path: z.ZodLiteral<"configuration/suite-export.zip">;
        kind: z.ZodLiteral<"configuration-suite-archive-v1">;
        size: z.ZodNumber;
        compressedSize: z.ZodNumber;
        sha256: z.ZodString;
    }, z.core.$strict>, z.ZodObject<{
        path: z.ZodString;
        kind: z.ZodLiteral<"data-transfer-manifest-v1">;
        sourceApplicationId: z.ZodString;
        size: z.ZodNumber;
        compressedSize: z.ZodNumber;
        sha256: z.ZodString;
    }, z.core.$strict>, z.ZodObject<{
        path: z.ZodString;
        kind: z.ZodLiteral<"jsonl-dataset">;
        sourceApplicationId: z.ZodString;
        datasetKey: z.ZodString;
        sourceDatasetId: z.ZodString;
        sourceDataFileId: z.ZodString;
        size: z.ZodNumber;
        compressedSize: z.ZodNumber;
        sha256: z.ZodString;
        recordCount: z.ZodNumber;
    }, z.core.$strict>], "kind">>;
    totals: z.ZodObject<{
        applicationCount: z.ZodNumber;
        fileCount: z.ZodNumber;
        dataFileCount: z.ZodNumber;
        recordCount: z.ZodNumber;
        byteCount: z.ZodNumber;
        compressedByteCount: z.ZodNumber;
    }, z.core.$strict>;
}, z.core.$strict>;
export type SuiteDataTransferPackageFile = z.infer<typeof suiteDataTransferPackageFileSchema>;
export type SuiteDataTransferPackageApplication = z.infer<typeof suiteDataTransferPackageApplicationSchema>;
export type SuiteDataTransferPackage = z.infer<typeof suiteDataTransferPackageSchema>;
export type SuiteDataTransferPackageBindingViolationCode = 'invalid-package' | 'configuration-applications-mismatch' | 'missing-data-manifest' | 'invalid-data-manifest' | 'data-snapshot-mismatch' | 'configuration-release-missing' | 'configuration-release-mismatch' | 'data-release-mismatch' | 'record-reference-application-missing' | 'record-reference-dataset-missing' | 'record-reference-id-field-mismatch' | 'package-data-inventory-mismatch';
export interface SuiteDataTransferPackageBindingViolation {
    readonly code: SuiteDataTransferPackageBindingViolationCode;
    readonly sourceApplicationId?: string;
    readonly datasetKey?: string;
}
export interface ValidateSuiteDataTransferPackageBindingsInput {
    readonly packageManifest: unknown;
    readonly dataManifests: ReadonlyMap<string, unknown>;
    readonly configurationReleases: ReadonlyMap<string, SuiteDataTransferReleaseBinding>;
}
export interface SuiteDataTransferPackageBindingCheck {
    readonly valid: boolean;
    readonly violations: SuiteDataTransferPackageBindingViolation[];
}
/** Cross-validates package metadata against parsed data manifests and exact releases from the nested configuration archive. */
export declare const validateSuiteDataTransferPackageBindings: (input: ValidateSuiteDataTransferPackageBindingsInput) => SuiteDataTransferPackageBindingCheck;
export {};
