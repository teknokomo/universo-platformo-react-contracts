"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.suiteArchiveManifestSchema = exports.suiteArchiveMetahubSchema = exports.suiteArchiveApplicationLinkSchema = exports.suiteArchiveApplicationSchema = exports.suiteArchiveFileEntrySchema = exports.suiteArchiveDataCategorySchema = exports.SUITE_ARCHIVE_DATA_CATEGORIES = exports.MAX_SUITE_ARCHIVE_COMPRESSION_RATIO = exports.MAX_SUITE_ARCHIVE_BYTES = exports.MAX_SUITE_ARCHIVE_FILE_BYTES = exports.MAX_SUITE_ARCHIVE_SOURCE_LOCKS = exports.MAX_SUITE_ARCHIVE_FILES = exports.SUITE_ARCHIVE_MANIFEST_VERSION = void 0;
const zod_1 = require("zod");
const source_lock_validation_js_1 = require("../publication/source-lock-validation.js");
const composition_lock_js_1 = require("../publication/composition-lock.js");
const source_lock_js_1 = require("../publication/source-lock.js");
const ringo_js_1 = require("../playcanvas/ringo.js");
exports.SUITE_ARCHIVE_MANIFEST_VERSION = 1;
exports.MAX_SUITE_ARCHIVE_FILES = 20_000;
exports.MAX_SUITE_ARCHIVE_SOURCE_LOCKS = 1_000;
exports.MAX_SUITE_ARCHIVE_FILE_BYTES = 128 * 1024 * 1024;
exports.MAX_SUITE_ARCHIVE_BYTES = 2 * 1024 * 1024 * 1024;
exports.MAX_SUITE_ARCHIVE_COMPRESSION_RATIO = 100;
exports.SUITE_ARCHIVE_DATA_CATEGORIES = [
    'metahub-publications',
    'applications',
    'application-records',
    'workspace-records',
    'assets',
    'authored-content',
    'identity-and-permissions',
    'credentials-and-secrets'
];
const digestSchema = zod_1.z.string().regex(/^[a-f0-9]{64}(?![\s\S])/u);
const identifierSchema = zod_1.z
    .string()
    .min(1)
    .max(160)
    .refine((value) => value === value.trim() &&
    ![...value].some((character) => {
        const codePoint = character.codePointAt(0) ?? 0;
        return codePoint <= 0x1f || codePoint === 0x7f;
    }));
const immutableRevisionSchema = zod_1.z.string().regex(/^[a-f0-9]{40}(?![\s\S])/u);
const exactPackageVersionSchema = zod_1.z
    .string()
    .regex(/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$(?![\s\S])/u);
const packageIntegritySchema = zod_1.z.string().regex(/^sha(?:256-[A-Za-z0-9+/]{43}=|512-[A-Za-z0-9+/]{86}==)$(?![\s\S])/u);
const archiveDataCategorySchema = zod_1.z.enum(exports.SUITE_ARCHIVE_DATA_CATEGORIES);
const archiveDataStateSchema = zod_1.z.enum(['not-selected', 'not-exported', 'present-empty', 'present']);
exports.suiteArchiveDataCategorySchema = zod_1.z
    .object({
    category: archiveDataCategorySchema,
    state: archiveDataStateSchema,
    itemCount: zod_1.z.number().int().min(0).max(Number.MAX_SAFE_INTEGER)
})
    .strict()
    .superRefine((entry, context) => {
    if (entry.state === 'present' && entry.itemCount === 0) {
        context.addIssue({ code: 'custom', path: ['itemCount'], message: 'Present data categories must contain at least one item' });
    }
    if (entry.state !== 'present' && entry.itemCount !== 0) {
        context.addIssue({ code: 'custom', path: ['itemCount'], message: 'Only present data categories may declare items' });
    }
    if (entry.category === 'credentials-and-secrets' && entry.state !== 'not-exported') {
        context.addIssue({ code: 'custom', path: ['state'], message: 'Credentials and secrets must never be included in a suite archive' });
    }
});
exports.suiteArchiveFileEntrySchema = zod_1.z
    .object({
    path: source_lock_js_1.publishedSourcePathSchema,
    kind: zod_1.z.enum(['metahub-snapshot', 'application-release', 'asset', 'module-source', 'scene', 'playcanvas-project', 'seed-data']),
    mediaType: zod_1.z
        .string()
        .max(160)
        .regex(/^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/iu),
    size: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_ARCHIVE_FILE_BYTES),
    compressedSize: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_ARCHIVE_FILE_BYTES),
    sha256: digestSchema,
    sourceId: source_lock_js_1.uuidV7IdentifierSchema,
    revision: identifierSchema,
    ownerId: source_lock_js_1.uuidV7IdentifierSchema,
    references: zod_1.z.array(source_lock_js_1.uuidV7IdentifierSchema).max(10_000)
})
    .strict();
exports.suiteArchiveApplicationSchema = zod_1.z
    .object({
    sourceApplicationId: source_lock_js_1.uuidV7IdentifierSchema,
    applicationKey: identifierSchema,
    sourceKind: zod_1.z.enum(['application', 'publication']),
    sourceCompositionLock: composition_lock_js_1.publicationCompositionLockSchema
})
    .strict();
exports.suiteArchiveApplicationLinkSchema = zod_1.z
    .object({
    consumerApplicationKey: identifierSchema,
    providerApplicationKey: identifierSchema,
    capability: zod_1.z.literal(ringo_js_1.PLAYCANVAS_RINGO_PROVIDER_CAPABILITY),
    contractVersion: zod_1.z.enum(['1', ringo_js_1.PLAYCANVAS_RINGO_BACKEND_CONTRACT_VERSION])
})
    .strict();
exports.suiteArchiveMetahubSchema = source_lock_js_1.publishedMetahubSourceLockSchema;
const suiteArchivePackageSchema = zod_1.z
    .object({
    name: identifierSchema,
    version: exactPackageVersionSchema,
    integrity: packageIntegritySchema
})
    .strict();
const suiteArchiveProductArtifactSchema = zod_1.z
    .object({
    productId: identifierSchema,
    revision: immutableRevisionSchema,
    adapterSha256: digestSchema,
    browserUiSha256: digestSchema.nullable(),
    contractAbiVersion: zod_1.z.number().int().min(1).max(Number.MAX_SAFE_INTEGER)
})
    .strict();
const sameSourceLock = (left, right) => {
    if (left.sourceId !== right.sourceId ||
        left.namespace !== right.namespace ||
        left.owner.kind !== right.owner.kind ||
        left.owner.id !== right.owner.id ||
        left.sourceMetahubId !== right.sourceMetahubId ||
        left.publicationId !== right.publicationId ||
        left.publicationVersionId !== right.publicationVersionId ||
        left.snapshotHash !== right.snapshotHash ||
        left.dependencies.length !== right.dependencies.length) {
        return false;
    }
    const rightDependencies = new Map(right.dependencies.map((dependency) => [dependency.sourceId, dependency]));
    return left.dependencies.every((dependency) => {
        const other = rightDependencies.get(dependency.sourceId);
        return Boolean(other &&
            dependency.namespace === other.namespace &&
            dependency.sourceMetahubId === other.sourceMetahubId &&
            dependency.publicationId === other.publicationId &&
            dependency.publicationVersionId === other.publicationVersionId &&
            dependency.snapshotHash === other.snapshotHash &&
            dependency.required === other.required);
    });
};
exports.suiteArchiveManifestSchema = zod_1.z
    .object({
    archiveVersion: zod_1.z.literal(exports.SUITE_ARCHIVE_MANIFEST_VERSION),
    generatedAt: zod_1.z.string().datetime({ offset: true }),
    platformContractAbiVersion: zod_1.z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
    productArtifacts: zod_1.z.array(suiteArchiveProductArtifactSchema).max(64),
    packages: zod_1.z.array(suiteArchivePackageSchema).max(2_000),
    sourceLocks: zod_1.z.array(source_lock_js_1.publishedSourceLockSchema).max(exports.MAX_SUITE_ARCHIVE_SOURCE_LOCKS),
    applications: zod_1.z.array(exports.suiteArchiveApplicationSchema).max(1_000),
    applicationLinks: zod_1.z.array(exports.suiteArchiveApplicationLinkSchema).max(10_000).optional(),
    metahubs: zod_1.z.array(exports.suiteArchiveMetahubSchema).max(1_000),
    metahubRootSourceIds: zod_1.z.array(source_lock_js_1.uuidV7IdentifierSchema).max(1_000),
    dataCategories: zod_1.z.array(exports.suiteArchiveDataCategorySchema).length(exports.SUITE_ARCHIVE_DATA_CATEGORIES.length),
    files: zod_1.z.array(exports.suiteArchiveFileEntrySchema).max(exports.MAX_SUITE_ARCHIVE_FILES),
    totalCompressedBytes: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_ARCHIVE_BYTES),
    totalUncompressedBytes: zod_1.z.number().int().min(0).max(exports.MAX_SUITE_ARCHIVE_BYTES)
})
    .strict()
    .superRefine((manifest, context) => {
    if (manifest.applications.length === 0 && manifest.metahubs.length === 0) {
        context.addIssue({
            code: 'custom',
            path: ['applications'],
            message: 'A suite archive must contain an application or a published metahub'
        });
    }
    if (manifest.files.length === 0) {
        context.addIssue({ code: 'custom', path: ['files'], message: 'A suite archive must contain at least one generated file' });
    }
    const categories = new Set();
    manifest.dataCategories.forEach((entry, index) => {
        if (categories.has(entry.category)) {
            context.addIssue({ code: 'custom', path: ['dataCategories', index, 'category'], message: 'Data categories must be unique' });
        }
        categories.add(entry.category);
    });
    exports.SUITE_ARCHIVE_DATA_CATEGORIES.forEach((category) => {
        if (!categories.has(category)) {
            context.addIssue({ code: 'custom', path: ['dataCategories'], message: `Missing explicit state for ${category}` });
        }
    });
    const paths = new Set();
    const caseFoldedPaths = new Set();
    let totalBytes = 0;
    let totalCompressedBytes = 0;
    manifest.files.forEach((file, index) => {
        const caseFoldedPath = file.path.toLowerCase();
        if (paths.has(file.path)) {
            context.addIssue({ code: 'custom', path: ['files', index, 'path'], message: 'Archive paths must be unique' });
        }
        if (caseFoldedPaths.has(caseFoldedPath)) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'path'],
                message: 'Archive paths must not collide on case-insensitive filesystems'
            });
        }
        paths.add(file.path);
        caseFoldedPaths.add(caseFoldedPath);
        totalBytes += file.size;
        totalCompressedBytes += file.compressedSize;
        if (!Number.isSafeInteger(totalCompressedBytes) || totalCompressedBytes > exports.MAX_SUITE_ARCHIVE_BYTES) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'compressedSize'],
                message: 'Archive exceeds the compressed byte limit'
            });
            totalCompressedBytes = exports.MAX_SUITE_ARCHIVE_BYTES + 1;
        }
        if (!Number.isSafeInteger(totalBytes) || totalBytes > exports.MAX_SUITE_ARCHIVE_BYTES) {
            context.addIssue({ code: 'custom', path: ['files', index, 'size'], message: 'Archive exceeds the uncompressed byte limit' });
            totalBytes = exports.MAX_SUITE_ARCHIVE_BYTES + 1;
        }
        if (file.size > 0 && (file.compressedSize === 0 || file.size / file.compressedSize > exports.MAX_SUITE_ARCHIVE_COMPRESSION_RATIO)) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'compressedSize'],
                message: 'Archive file exceeds the allowed compression ratio'
            });
        }
    });
    if (manifest.totalCompressedBytes !== totalCompressedBytes) {
        context.addIssue({
            code: 'custom',
            path: ['totalCompressedBytes'],
            message: 'Declared compressed total must equal the sum of file compressed sizes'
        });
    }
    if (manifest.totalUncompressedBytes !== totalBytes) {
        context.addIssue({
            code: 'custom',
            path: ['totalUncompressedBytes'],
            message: 'Declared total size must equal the sum of file sizes'
        });
    }
    const applicationIds = new Set();
    const applicationKeys = new Set();
    manifest.applications.forEach((application, index) => {
        if (applicationIds.has(application.sourceApplicationId)) {
            context.addIssue({
                code: 'custom',
                path: ['applications', index, 'sourceApplicationId'],
                message: 'Application source IDs must be unique'
            });
        }
        applicationIds.add(application.sourceApplicationId);
        if (applicationKeys.has(application.applicationKey)) {
            context.addIssue({ code: 'custom', path: ['applications', index, 'applicationKey'], message: 'Application keys must be unique' });
        }
        applicationKeys.add(application.applicationKey);
        const sourceCount = application.sourceCompositionLock.sources.length;
        if (application.sourceKind === 'publication' && sourceCount === 0) {
            context.addIssue({
                code: 'custom',
                path: ['applications', index, 'sourceCompositionLock', 'sources'],
                message: 'Publication-backed applications must include a non-empty exact source composition lock'
            });
        }
        if (application.sourceKind === 'application' && sourceCount !== 0) {
            context.addIssue({
                code: 'custom',
                path: ['applications', index, 'sourceCompositionLock', 'sources'],
                message: 'Independent applications must declare an empty source composition lock'
            });
        }
    });
    const applicationLinks = manifest.applicationLinks ?? [];
    const applicationLinkKeys = new Set();
    applicationLinks.forEach((link, index) => {
        if (!applicationKeys.has(link.consumerApplicationKey)) {
            context.addIssue({
                code: 'custom',
                path: ['applicationLinks', index, 'consumerApplicationKey'],
                message: 'An application link consumer must be included in the archive'
            });
        }
        if (!applicationKeys.has(link.providerApplicationKey)) {
            context.addIssue({
                code: 'custom',
                path: ['applicationLinks', index, 'providerApplicationKey'],
                message: 'An application link provider must be included in the archive'
            });
        }
        if (link.consumerApplicationKey === link.providerApplicationKey) {
            context.addIssue({
                code: 'custom',
                path: ['applicationLinks', index],
                message: 'An application cannot provide a capability to itself'
            });
        }
        const key = `${link.consumerApplicationKey}\u0000${link.providerApplicationKey}\u0000${link.capability}\u0000${link.contractVersion}`;
        if (applicationLinkKeys.has(key)) {
            context.addIssue({
                code: 'custom',
                path: ['applicationLinks', index],
                message: 'Application links must be unique'
            });
        }
        applicationLinkKeys.add(key);
    });
    const sourceIds = new Set();
    manifest.sourceLocks.forEach((lock, lockIndex) => {
        lock.sources.forEach((source, sourceIndex) => {
            if (sourceIds.has(source.sourceId)) {
                context.addIssue({
                    code: 'custom',
                    path: ['sourceLocks', lockIndex, 'sources', sourceIndex, 'sourceId'],
                    message: 'Artifact source IDs must be unique across the archive'
                });
            }
            sourceIds.add(source.sourceId);
        });
    });
    const metahubsById = new Map();
    manifest.metahubs.forEach((metahub, index) => {
        if (metahubsById.has(metahub.sourceId)) {
            context.addIssue({ code: 'custom', path: ['metahubs', index, 'sourceId'], message: 'Metahub source IDs must be unique' });
        }
        metahubsById.set(metahub.sourceId, metahub);
    });
    const rootSourceIds = new Set();
    manifest.metahubRootSourceIds.forEach((sourceId, index) => {
        if (rootSourceIds.has(sourceId)) {
            context.addIssue({ code: 'custom', path: ['metahubRootSourceIds', index], message: 'Metahub root source IDs must be unique' });
        }
        rootSourceIds.add(sourceId);
    });
    for (const issue of (0, source_lock_validation_js_1.getPublishedMetahubSourceGraphIssues)(manifest.metahubs, manifest.metahubRootSourceIds)) {
        context.addIssue({
            code: 'custom',
            path: issue.path.map((part) => (part === 'sources' ? 'metahubs' : part === 'rootSourceIds' ? 'metahubRootSourceIds' : part)),
            message: issue.message
        });
    }
    manifest.applications.forEach((application, applicationIndex) => {
        application.sourceCompositionLock.sources.forEach((source, sourceIndex) => {
            const archivedSource = metahubsById.get(source.sourceId);
            if (!archivedSource || !sameSourceLock(source, archivedSource)) {
                context.addIssue({
                    code: 'custom',
                    path: ['applications', applicationIndex, 'sourceCompositionLock', 'sources', sourceIndex],
                    message: 'Every application source lock must resolve to the same exact metahub revision and dependency lock in the archive'
                });
            }
            if (source.origin.kind === 'connector' && !rootSourceIds.has(source.sourceId)) {
                context.addIssue({
                    code: 'custom',
                    path: ['applications', applicationIndex, 'sourceCompositionLock', 'sources', sourceIndex],
                    message: 'Every directly linked application source must be declared as an archive root'
                });
            }
        });
    });
    const packageVersions = new Set();
    manifest.packages.forEach((dependency, index) => {
        const key = `${dependency.name}\u0000${dependency.version}`;
        if (packageVersions.has(key)) {
            context.addIssue({ code: 'custom', path: ['packages', index], message: 'Package dependencies must be unique' });
        }
        packageVersions.add(key);
    });
    const productArtifacts = new Set();
    manifest.productArtifacts.forEach((artifact, index) => {
        const key = `${artifact.productId}\u0000${artifact.revision}`;
        if (productArtifacts.has(key)) {
            context.addIssue({ code: 'custom', path: ['productArtifacts', index], message: 'Product artifact revisions must be unique' });
        }
        productArtifacts.add(key);
    });
});
