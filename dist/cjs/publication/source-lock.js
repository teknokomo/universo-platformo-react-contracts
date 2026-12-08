"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizePublishedSourceLock = exports.publishedSourceLockSchema = exports.publishedSourceReferenceLockSchema = exports.publishedSourceFileLockSchema = exports.publishedSourcePathSchema = exports.publishedMetahubSourceGraphLockSchema = exports.publishedMetahubSourceLockSchema = exports.publishedMetahubSourceLockBaseSchema = exports.publishedMetahubDependencyLockSchema = exports.publishedMetahubOwnerSchema = exports.publishedMetahubNamespaceSchema = exports.uuidV7IdentifierSchema = exports.PUBLISHED_METAHUB_SOURCE_GRAPH_LOCK_SCHEMA_VERSION = exports.PUBLISHED_SOURCE_LOCK_SCHEMA_VERSION = void 0;
const zod_1 = require("zod");
const sort_js_1 = require("./sort.js");
const source_lock_validation_js_1 = require("./source-lock-validation.js");
exports.PUBLISHED_SOURCE_LOCK_SCHEMA_VERSION = 1;
exports.PUBLISHED_METAHUB_SOURCE_GRAPH_LOCK_SCHEMA_VERSION = 1;
const gitRevisionSchema = zod_1.z.string().regex(/^[a-f0-9]{40}(?![\s\S])/);
const sha256DigestSchema = zod_1.z.string().regex(/^[a-f0-9]{64}(?![\s\S])/);
const CANONICAL_UUID_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u;
const UUID_V7_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u;
exports.uuidV7IdentifierSchema = zod_1.z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 identifier');
const canonicalUuidIdentifierSchema = zod_1.z.string().regex(CANONICAL_UUID_PATTERN, 'Expected a canonical UUID identifier');
exports.publishedMetahubNamespaceSchema = zod_1.z
    .string()
    .min(1)
    .max(96)
    .regex(/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*(?![\s\S])/u, 'Expected a canonical lowercase source namespace');
exports.publishedMetahubOwnerSchema = zod_1.z.discriminatedUnion('kind', [
    zod_1.z.object({ kind: zod_1.z.literal('user'), id: canonicalUuidIdentifierSchema }).strict(),
    zod_1.z.object({ kind: zod_1.z.literal('workspace'), id: exports.uuidV7IdentifierSchema }).strict(),
    zod_1.z.object({ kind: zod_1.z.literal('organization'), id: exports.uuidV7IdentifierSchema }).strict(),
    zod_1.z.object({ kind: zod_1.z.literal('platform'), id: exports.uuidV7IdentifierSchema }).strict()
]);
exports.publishedMetahubDependencyLockSchema = zod_1.z
    .object({
    sourceId: exports.uuidV7IdentifierSchema,
    namespace: exports.publishedMetahubNamespaceSchema,
    sourceMetahubId: exports.uuidV7IdentifierSchema,
    publicationId: exports.uuidV7IdentifierSchema,
    publicationVersionId: exports.uuidV7IdentifierSchema,
    snapshotHash: sha256DigestSchema,
    required: zod_1.z.boolean()
})
    .strict();
/** Immutable identity and exact content revision for one published metahub source. */
exports.publishedMetahubSourceLockBaseSchema = zod_1.z
    .object({
    sourceId: exports.uuidV7IdentifierSchema,
    namespace: exports.publishedMetahubNamespaceSchema,
    owner: exports.publishedMetahubOwnerSchema,
    sourceMetahubId: exports.uuidV7IdentifierSchema,
    publicationId: exports.uuidV7IdentifierSchema,
    publicationVersionId: exports.uuidV7IdentifierSchema,
    snapshotHash: sha256DigestSchema,
    dependencies: zod_1.z.array(exports.publishedMetahubDependencyLockSchema).max(1_000)
})
    .strict();
exports.publishedMetahubSourceLockSchema = exports.publishedMetahubSourceLockBaseSchema.superRefine((source, context) => {
    const dependencyIds = new Set();
    source.dependencies.forEach((dependency, index) => {
        if (dependency.sourceId === source.sourceId) {
            context.addIssue({ code: 'custom', path: ['dependencies', index, 'sourceId'], message: 'A source cannot depend on itself' });
        }
        if (dependencyIds.has(dependency.sourceId)) {
            context.addIssue({ code: 'custom', path: ['dependencies', index, 'sourceId'], message: 'Source dependencies must be unique' });
        }
        dependencyIds.add(dependency.sourceId);
    });
});
exports.publishedMetahubSourceGraphLockSchema = zod_1.z
    .object({
    schemaVersion: zod_1.z.literal(exports.PUBLISHED_METAHUB_SOURCE_GRAPH_LOCK_SCHEMA_VERSION),
    rootSourceIds: zod_1.z.array(exports.uuidV7IdentifierSchema).min(1).max(1_000),
    sources: zod_1.z.array(exports.publishedMetahubSourceLockSchema).min(1).max(1_000)
})
    .strict()
    .superRefine((graph, context) => {
    for (const issue of (0, source_lock_validation_js_1.getPublishedMetahubSourceGraphIssues)(graph.sources, graph.rootSourceIds)) {
        context.addIssue({ code: 'custom', path: issue.path, message: issue.message });
    }
    const rootIds = new Set();
    graph.rootSourceIds.forEach((sourceId, index) => {
        if (rootIds.has(sourceId)) {
            context.addIssue({ code: 'custom', path: ['rootSourceIds', index], message: 'Root source IDs must be unique' });
        }
        rootIds.add(sourceId);
    });
});
const hasControlCharacters = (value) => {
    for (const character of value) {
        const codePoint = character.codePointAt(0);
        if (codePoint != null && (codePoint <= 0x1f || codePoint === 0x7f))
            return true;
    }
    return false;
};
const sourceIdSchema = zod_1.z
    .string()
    .min(1)
    .max(160)
    .refine((sourceId) => sourceId === sourceId.trim() && !hasControlCharacters(sourceId), 'Expected a non-empty source identifier without surrounding whitespace or control characters');
const isSafeRelativeSourcePath = (path) => {
    if (path !== path.normalize('NFC') ||
        path.startsWith('/') ||
        path.includes('\\') ||
        path.includes(':') ||
        hasControlCharacters(path) ||
        /[?#%]/.test(path)) {
        return false;
    }
    return path.split('/').every((segment) => segment.length > 0 && segment !== '.' && segment !== '..' && segment === segment.trim());
};
/** Canonical POSIX-relative path for a file included in a published source lock. */
exports.publishedSourcePathSchema = zod_1.z.string().min(1).max(512).refine(isSafeRelativeSourcePath, {
    message: 'Expected a safe, canonical relative source path'
});
exports.publishedSourceFileLockSchema = zod_1.z
    .object({
    path: exports.publishedSourcePathSchema,
    sha256: sha256DigestSchema
})
    .strict();
exports.publishedSourceReferenceLockSchema = zod_1.z
    .object({
    sourceId: sourceIdSchema,
    revision: gitRevisionSchema,
    files: zod_1.z.array(exports.publishedSourceFileLockSchema).min(1).max(10_000)
})
    .strict()
    .superRefine((source, context) => {
    const paths = new Set();
    source.files.forEach((file, index) => {
        if (paths.has(file.path)) {
            context.addIssue({
                code: 'custom',
                path: ['files', index, 'path'],
                message: 'Source file paths must be unique'
            });
        }
        paths.add(file.path);
    });
});
exports.publishedSourceLockSchema = zod_1.z
    .object({
    schemaVersion: zod_1.z.literal(exports.PUBLISHED_SOURCE_LOCK_SCHEMA_VERSION),
    sources: zod_1.z.array(exports.publishedSourceReferenceLockSchema).min(1).max(1_000)
})
    .strict()
    .superRefine((lock, context) => {
    const sourceIds = new Set();
    lock.sources.forEach((source, index) => {
        if (sourceIds.has(source.sourceId)) {
            context.addIssue({
                code: 'custom',
                path: ['sources', index, 'sourceId'],
                message: 'Source identifiers must be unique within a lock'
            });
        }
        sourceIds.add(source.sourceId);
    });
});
/** Validates a source lock and sorts its collections for reproducible serialization. */
const normalizePublishedSourceLock = (input) => {
    const lock = exports.publishedSourceLockSchema.parse(input);
    return {
        ...lock,
        sources: lock.sources
            .map((source) => ({
            ...source,
            files: [...source.files].sort((left, right) => (0, sort_js_1.compareStrings)(left.path, right.path))
        }))
            .sort((left, right) => (0, sort_js_1.compareStrings)(left.sourceId, right.sourceId))
    };
};
exports.normalizePublishedSourceLock = normalizePublishedSourceLock;
