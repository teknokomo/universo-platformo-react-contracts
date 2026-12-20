"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSuiteDataTransferPackageBindings = exports.suiteDataTransferPackageSchema = exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_COMPRESSED_BYTES = exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_UNCOMPRESSED_BYTES = exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_DATA_MANIFEST_BYTES = exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_MANIFEST_BYTES = exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_FILES = exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_DATA_FILES = exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_APPLICATIONS = exports.SUITE_DATA_TRANSFER_PACKAGE_CONFIGURATION_PATH = exports.SUITE_DATA_TRANSFER_PACKAGE_MANIFEST_PATH = exports.SUITE_DATA_TRANSFER_PACKAGE_VERSION = void 0;
const zod_1 = require("zod");
const source_lock_js_1 = require("../publication/source-lock.js");
const suite_manifest_js_1 = require("./suite-manifest.js");
const suite_data_transfer_js_1 = require("./suite-data-transfer.js");
exports.SUITE_DATA_TRANSFER_PACKAGE_VERSION = 1;
exports.SUITE_DATA_TRANSFER_PACKAGE_MANIFEST_PATH = 'manifest.json';
exports.SUITE_DATA_TRANSFER_PACKAGE_CONFIGURATION_PATH = 'configuration/suite-export.zip';
exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_APPLICATIONS = 1_000;
exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_DATA_FILES = suite_data_transfer_js_1.MAX_SUITE_DATA_TRANSFER_FILES;
exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_FILES = exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_APPLICATIONS + exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_DATA_FILES + 1;
exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_MANIFEST_BYTES = 4 * 1024 * 1024;
exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_DATA_MANIFEST_BYTES = 4 * 1024 * 1024;
exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_UNCOMPRESSED_BYTES = 256 * 1024 * 1024;
exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_COMPRESSED_BYTES = 512 * 1024 * 1024;
const sha256Schema = zod_1.z.string().regex(/^[a-f0-9]{64}(?![\s\S])/u);
const datasetKeySchema = zod_1.z
    .string()
    .regex(/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$(?![\s\S])/u)
    .max(160);
const packageFileSizeSchema = zod_1.z.number().int().min(1).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_UNCOMPRESSED_BYTES);
const packageCompressedSizeSchema = zod_1.z.number().int().min(1).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_COMPRESSED_BYTES);
const configurationArchiveFileSchema = zod_1.z
    .object({
    path: zod_1.z.literal(exports.SUITE_DATA_TRANSFER_PACKAGE_CONFIGURATION_PATH),
    kind: zod_1.z.literal('configuration-suite-archive-v1'),
    size: packageFileSizeSchema,
    compressedSize: packageCompressedSizeSchema,
    sha256: sha256Schema
})
    .strict();
const dataTransferManifestFileSchema = zod_1.z
    .object({
    path: source_lock_js_1.publishedSourcePathSchema,
    kind: zod_1.z.literal('data-transfer-manifest-v1'),
    sourceApplicationId: source_lock_js_1.uuidV7IdentifierSchema,
    size: zod_1.z.number().int().min(1).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_DATA_MANIFEST_BYTES),
    compressedSize: packageCompressedSizeSchema,
    sha256: sha256Schema
})
    .strict()
    .superRefine((file, context) => {
    if (file.path !== `data-manifests/${file.sourceApplicationId}.json`) {
        context.addIssue({
            code: 'custom',
            path: ['path'],
            message: 'Data manifest path must be derived from its source application ID'
        });
    }
});
const jsonlDatasetFileSchema = zod_1.z
    .object({
    path: source_lock_js_1.publishedSourcePathSchema,
    kind: zod_1.z.literal('jsonl-dataset'),
    sourceApplicationId: source_lock_js_1.uuidV7IdentifierSchema,
    datasetKey: datasetKeySchema,
    sourceDatasetId: source_lock_js_1.uuidV7IdentifierSchema,
    sourceDataFileId: source_lock_js_1.uuidV7IdentifierSchema,
    size: zod_1.z.number().int().min(1).max(suite_data_transfer_js_1.MAX_SUITE_DATA_TRANSFER_FILE_BYTES),
    compressedSize: packageCompressedSizeSchema,
    sha256: sha256Schema,
    recordCount: zod_1.z.number().int().min(1).max(suite_data_transfer_js_1.MAX_SUITE_DATA_TRANSFER_FILE_RECORDS)
})
    .strict()
    .superRefine((file, context) => {
    const expectedPrefix = `applications/${file.sourceApplicationId}/data/`;
    if (!file.path.startsWith(expectedPrefix) || !file.path.endsWith('.jsonl')) {
        context.addIssue({
            code: 'custom',
            path: ['path'],
            message: 'JSONL path must be inside its source application data directory'
        });
    }
});
const suiteDataTransferPackageFileSchema = zod_1.z.discriminatedUnion('kind', [
    configurationArchiveFileSchema,
    dataTransferManifestFileSchema,
    jsonlDatasetFileSchema
]);
const suiteDataTransferPackageApplicationSchema = zod_1.z
    .object({
    sourceApplicationId: source_lock_js_1.uuidV7IdentifierSchema,
    manifestPath: source_lock_js_1.publishedSourcePathSchema,
    sourceRelease: suite_data_transfer_js_1.suiteDataTransferReleaseBindingSchema,
    sourceSnapshot: zod_1.z
        .object({
        snapshotId: source_lock_js_1.uuidV7IdentifierSchema,
        sourceSnapshotId: source_lock_js_1.uuidV7IdentifierSchema,
        sourceSnapshotSha256: sha256Schema,
        consistency: zod_1.z.enum(['repeatable-read', 'immutable-source-revision'])
    })
        .strict()
})
    .strict()
    .superRefine((application, context) => {
    if (application.manifestPath !== `data-manifests/${application.sourceApplicationId}.json`) {
        context.addIssue({
            code: 'custom',
            path: ['manifestPath'],
            message: 'Application manifest path must be derived from its source application ID'
        });
    }
});
const suiteDataTransferPackageTotalsSchema = zod_1.z
    .object({
    applicationCount: zod_1.z.number().int().min(1).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_APPLICATIONS),
    fileCount: zod_1.z.number().int().min(2).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_FILES),
    dataFileCount: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_DATA_FILES),
    recordCount: zod_1.z.number().int().min(0).max(suite_data_transfer_js_1.MAX_SUITE_DATA_TRANSFER_TOTAL_RECORDS),
    byteCount: zod_1.z.number().int().min(2).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_UNCOMPRESSED_BYTES),
    compressedByteCount: zod_1.z.number().int().min(2).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_COMPRESSED_BYTES)
})
    .strict();
exports.suiteDataTransferPackageSchema = zod_1.z
    .object({
    packageVersion: zod_1.z.literal(exports.SUITE_DATA_TRANSFER_PACKAGE_VERSION),
    applications: zod_1.z.array(suiteDataTransferPackageApplicationSchema).min(1).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_APPLICATIONS),
    files: zod_1.z.array(suiteDataTransferPackageFileSchema).min(2).max(exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_FILES),
    totals: suiteDataTransferPackageTotalsSchema
})
    .strict()
    .superRefine((suitePackage, context) => {
    const applicationsById = new Map();
    suitePackage.applications.forEach((application, index) => {
        if (applicationsById.has(application.sourceApplicationId)) {
            context.addIssue({
                code: 'custom',
                path: ['applications', index, 'sourceApplicationId'],
                message: 'Source application references must be unique'
            });
        }
        else {
            applicationsById.set(application.sourceApplicationId, { manifestPath: application.manifestPath, index });
        }
    });
    const paths = new Set();
    const caseFoldedPaths = new Set();
    const manifestCounts = new Map();
    const dataFileIds = new Set();
    let configurationArchiveCount = 0;
    let dataFileCount = 0;
    let recordCount = 0;
    let byteCount = 0;
    let compressedByteCount = 0;
    suitePackage.files.forEach((file, index) => {
        const caseFoldedPath = file.path.toLowerCase();
        if (paths.has(file.path)) {
            context.addIssue({ code: 'custom', path: ['files', index, 'path'], message: 'Package file paths must be unique' });
        }
        if (caseFoldedPaths.has(caseFoldedPath)) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'path'],
                message: 'Package file paths must not collide on case-insensitive filesystems'
            });
        }
        paths.add(file.path);
        caseFoldedPaths.add(caseFoldedPath);
        byteCount += file.size;
        compressedByteCount += file.compressedSize;
        if (!Number.isSafeInteger(byteCount) || byteCount > exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_UNCOMPRESSED_BYTES) {
            context.addIssue({ code: 'custom', path: ['files', index, 'size'], message: 'Package exceeds the uncompressed byte limit' });
        }
        if (!Number.isSafeInteger(compressedByteCount) || compressedByteCount > exports.MAX_SUITE_DATA_TRANSFER_PACKAGE_COMPRESSED_BYTES) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'compressedSize'],
                message: 'Package exceeds the compressed byte limit'
            });
        }
        if (file.size / file.compressedSize > suite_manifest_js_1.MAX_SUITE_ARCHIVE_COMPRESSION_RATIO) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'compressedSize'],
                message: 'Package file exceeds the allowed compression ratio'
            });
        }
        if (file.kind === 'configuration-suite-archive-v1') {
            configurationArchiveCount += 1;
            return;
        }
        const application = applicationsById.get(file.sourceApplicationId);
        if (!application) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'sourceApplicationId'],
                message: 'Package file references an undeclared source application'
            });
        }
        if (file.kind === 'data-transfer-manifest-v1') {
            if (application && application.manifestPath !== file.path) {
                context.addIssue({
                    code: 'custom',
                    path: ['files', index, 'path'],
                    message: 'Manifest file does not match the application manifest reference'
                });
            }
            manifestCounts.set(file.sourceApplicationId, (manifestCounts.get(file.sourceApplicationId) ?? 0) + 1);
            return;
        }
        dataFileCount += 1;
        recordCount += file.recordCount;
        const sourceFileKey = `${file.sourceApplicationId}\u0000${file.sourceDataFileId}`;
        if (dataFileIds.has(sourceFileKey)) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'sourceDataFileId'],
                message: 'Source data file IDs must be unique within an application'
            });
        }
        dataFileIds.add(sourceFileKey);
        if (!Number.isSafeInteger(recordCount) || recordCount > suite_data_transfer_js_1.MAX_SUITE_DATA_TRANSFER_TOTAL_RECORDS) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'recordCount'],
                message: 'Package exceeds the total record limit'
            });
        }
    });
    if (configurationArchiveCount !== 1) {
        context.addIssue({
            code: 'custom',
            path: ['files'],
            message: 'Package must contain exactly one configuration-only suite archive v1 file'
        });
    }
    suitePackage.applications.forEach((application, index) => {
        if (manifestCounts.get(application.sourceApplicationId) !== 1) {
            context.addIssue({
                code: 'custom',
                path: ['applications', index, 'manifestPath'],
                message: 'Every application must reference exactly one data-transfer manifest file'
            });
        }
    });
    if (suitePackage.totals.applicationCount !== suitePackage.applications.length) {
        context.addIssue({
            code: 'custom',
            path: ['totals', 'applicationCount'],
            message: 'Declared application count must match application references'
        });
    }
    if (suitePackage.totals.fileCount !== suitePackage.files.length) {
        context.addIssue({ code: 'custom', path: ['totals', 'fileCount'], message: 'Declared file count must match the inventory' });
    }
    if (suitePackage.totals.dataFileCount !== dataFileCount) {
        context.addIssue({
            code: 'custom',
            path: ['totals', 'dataFileCount'],
            message: 'Declared data file count must match the inventory'
        });
    }
    if (suitePackage.totals.recordCount !== recordCount) {
        context.addIssue({ code: 'custom', path: ['totals', 'recordCount'], message: 'Declared record count must match the inventory' });
    }
    if (suitePackage.totals.byteCount !== byteCount) {
        context.addIssue({ code: 'custom', path: ['totals', 'byteCount'], message: 'Declared byte count must match the inventory' });
    }
    if (suitePackage.totals.compressedByteCount !== compressedByteCount) {
        context.addIssue({
            code: 'custom',
            path: ['totals', 'compressedByteCount'],
            message: 'Declared compressed byte count must match the inventory'
        });
    }
});
const releaseBindingMatches = (left, right) => left.releaseVersion === right.releaseVersion && left.sourceKind === right.sourceKind && left.snapshotHash === right.snapshotHash;
/** Cross-validates package metadata against parsed data manifests and exact releases from the nested configuration archive. */
const validateSuiteDataTransferPackageBindings = (input) => {
    const parsedPackage = exports.suiteDataTransferPackageSchema.safeParse(input.packageManifest);
    if (!parsedPackage.success)
        return { valid: false, violations: [{ code: 'invalid-package' }] };
    const suitePackage = parsedPackage.data;
    const packageApplicationIds = new Set(suitePackage.applications.map(({ sourceApplicationId }) => sourceApplicationId));
    const configurationApplicationIds = new Set(input.configurationReleases.keys());
    const dataManifestApplicationIds = new Set(input.dataManifests.keys());
    const violations = [];
    if (packageApplicationIds.size !== configurationApplicationIds.size ||
        [...packageApplicationIds].some((sourceApplicationId) => !configurationApplicationIds.has(sourceApplicationId)) ||
        packageApplicationIds.size !== dataManifestApplicationIds.size ||
        [...packageApplicationIds].some((sourceApplicationId) => !dataManifestApplicationIds.has(sourceApplicationId))) {
        violations.push({ code: 'configuration-applications-mismatch' });
    }
    const parsedManifests = new Map();
    for (const application of suitePackage.applications) {
        const sourceApplicationId = application.sourceApplicationId;
        const manifestInput = input.dataManifests.get(sourceApplicationId);
        if (manifestInput === undefined) {
            violations.push({ code: 'missing-data-manifest', sourceApplicationId });
            continue;
        }
        const parsedManifest = suite_data_transfer_js_1.suiteDataTransferManifestSchema.safeParse(manifestInput);
        if (!parsedManifest.success || parsedManifest.data.snapshot.sourceApplicationId !== sourceApplicationId) {
            violations.push({ code: 'invalid-data-manifest', sourceApplicationId });
            continue;
        }
        const manifest = parsedManifest.data;
        parsedManifests.set(sourceApplicationId, manifest);
        if (application.sourceSnapshot.snapshotId !== manifest.snapshot.snapshotId ||
            application.sourceSnapshot.sourceSnapshotId !== manifest.snapshot.sourceSnapshotId ||
            application.sourceSnapshot.sourceSnapshotSha256 !== manifest.snapshot.sourceSnapshotSha256 ||
            application.sourceSnapshot.consistency !== manifest.snapshot.consistency) {
            violations.push({ code: 'data-snapshot-mismatch', sourceApplicationId });
        }
        if (!releaseBindingMatches(application.sourceRelease, manifest.snapshot.sourceRelease)) {
            violations.push({ code: 'data-release-mismatch', sourceApplicationId });
        }
        const configurationRelease = input.configurationReleases.get(sourceApplicationId);
        if (!configurationRelease) {
            violations.push({ code: 'configuration-release-missing', sourceApplicationId });
        }
        else {
            const parsedConfigurationRelease = suite_data_transfer_js_1.suiteDataTransferReleaseBindingSchema.safeParse(configurationRelease);
            if (!parsedConfigurationRelease.success || !releaseBindingMatches(application.sourceRelease, parsedConfigurationRelease.data)) {
                violations.push({ code: 'configuration-release-mismatch', sourceApplicationId });
            }
        }
        const declaredFiles = suitePackage.files.filter((file) => file.kind === 'jsonl-dataset' && file.sourceApplicationId === sourceApplicationId);
        const matchedPackagePaths = new Set();
        for (const dataFile of manifest.files) {
            const expectedPath = `applications/${sourceApplicationId}/${dataFile.path}`;
            const packageFile = declaredFiles.find((candidate) => candidate.sourceDataFileId === dataFile.sourceDataFileId && candidate.path === expectedPath);
            if (!packageFile ||
                packageFile.datasetKey !== dataFile.datasetKey ||
                packageFile.sourceDatasetId !== dataFile.sourceDatasetId ||
                packageFile.size !== dataFile.size ||
                packageFile.sha256 !== dataFile.sha256 ||
                packageFile.recordCount !== dataFile.recordCount) {
                violations.push({ code: 'package-data-inventory-mismatch', sourceApplicationId });
                continue;
            }
            matchedPackagePaths.add(packageFile.path);
        }
        if (matchedPackagePaths.size !== declaredFiles.length) {
            violations.push({ code: 'package-data-inventory-mismatch', sourceApplicationId });
        }
    }
    for (const [sourceApplicationId, manifest] of parsedManifests) {
        for (const dataset of manifest.datasets) {
            for (const reference of dataset.recordReferenceMappings) {
                if (!packageApplicationIds.has(reference.referencedSourceApplicationId)) {
                    violations.push({
                        code: 'record-reference-application-missing',
                        sourceApplicationId,
                        datasetKey: dataset.datasetKey
                    });
                    continue;
                }
                const referencedManifest = parsedManifests.get(reference.referencedSourceApplicationId);
                const referencedDataset = referencedManifest?.datasets.find((candidate) => candidate.datasetKey === reference.referencedDatasetKey);
                if (!referencedDataset) {
                    violations.push({
                        code: 'record-reference-dataset-missing',
                        sourceApplicationId,
                        datasetKey: dataset.datasetKey
                    });
                }
                else if (referencedDataset.idRemapping.sourceRecordIdField !== reference.referencedSourceRecordIdField) {
                    violations.push({
                        code: 'record-reference-id-field-mismatch',
                        sourceApplicationId,
                        datasetKey: dataset.datasetKey
                    });
                }
            }
        }
    }
    return { valid: violations.length === 0, violations };
};
exports.validateSuiteDataTransferPackageBindings = validateSuiteDataTransferPackageBindings;
