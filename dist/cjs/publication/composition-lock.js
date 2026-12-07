"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizePublicationCompositionLock = exports.publicationCompositionLockSchema = exports.publicationCompositionSourceSchema = exports.PUBLICATION_SOURCE_ACCESS_STATES = exports.PUBLICATION_SOURCE_UPDATE_POLICIES = exports.PUBLICATION_COMPOSITION_ORDER_POLICY = exports.PUBLICATION_COMPOSITION_LOCK_SCHEMA_VERSION = void 0;
const zod_1 = require("zod");
const sort_js_1 = require("./sort.js");
const source_lock_validation_js_1 = require("./source-lock-validation.js");
const source_lock_js_1 = require("./source-lock.js");
exports.PUBLICATION_COMPOSITION_LOCK_SCHEMA_VERSION = 1;
exports.PUBLICATION_COMPOSITION_ORDER_POLICY = 'connector-publication-topological-order-v1';
exports.PUBLICATION_SOURCE_UPDATE_POLICIES = ['pinned', 'track'];
exports.PUBLICATION_SOURCE_ACCESS_STATES = ['available', 'revoked', 'unavailable'];
const sortOrderSchema = zod_1.z.number().int().min(Number.MIN_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER);
const connectorOriginSchema = zod_1.z
    .object({
    kind: zod_1.z.literal('connector'),
    connectorId: source_lock_js_1.uuidV7IdentifierSchema,
    linkId: source_lock_js_1.uuidV7IdentifierSchema,
    connectorSortOrder: sortOrderSchema,
    publicationSortOrder: sortOrderSchema
})
    .strict();
const dependencyOriginSchema = zod_1.z.object({ kind: zod_1.z.literal('dependency') }).strict();
exports.publicationCompositionSourceSchema = source_lock_js_1.publishedMetahubSourceLockBaseSchema
    .extend({
    origin: zod_1.z.discriminatedUnion('kind', [connectorOriginSchema, dependencyOriginSchema]),
    accessState: zod_1.z.enum(exports.PUBLICATION_SOURCE_ACCESS_STATES),
    updatePolicy: zod_1.z.enum(exports.PUBLICATION_SOURCE_UPDATE_POLICIES)
})
    .strict()
    .superRefine((source, context) => {
    const dependencyIds = new Set();
    source.dependencies.forEach((dependency, index) => {
        if (dependencyIds.has(dependency.sourceId)) {
            context.addIssue({ code: 'custom', path: ['dependencies', index, 'sourceId'], message: 'Source dependencies must be unique' });
        }
        dependencyIds.add(dependency.sourceId);
    });
});
exports.publicationCompositionLockSchema = zod_1.z
    .object({
    schemaVersion: zod_1.z.literal(exports.PUBLICATION_COMPOSITION_LOCK_SCHEMA_VERSION),
    orderPolicy: zod_1.z.literal(exports.PUBLICATION_COMPOSITION_ORDER_POLICY),
    sources: zod_1.z.array(exports.publicationCompositionSourceSchema).max(1_000),
    defaultLayoutSourceLinkId: source_lock_js_1.uuidV7IdentifierSchema.nullable()
})
    .strict()
    .superRefine((lock, context) => {
    const directSources = lock.sources.filter((source) => source.origin.kind === 'connector');
    if (lock.sources.length > 0 && directSources.length === 0) {
        context.addIssue({ code: 'custom', path: ['sources'], message: 'A non-empty composition must include a connector-linked source' });
    }
    const linkIds = new Set();
    const connectorPublicationIds = new Set();
    const publicationIds = new Set();
    directSources.forEach((source) => {
        if (source.origin.kind !== 'connector')
            return;
        const index = lock.sources.indexOf(source);
        if (linkIds.has(source.origin.linkId)) {
            context.addIssue({
                code: 'custom',
                path: ['sources', index, 'origin', 'linkId'],
                message: 'Publication link IDs must be unique'
            });
        }
        linkIds.add(source.origin.linkId);
        const connectorPublicationKey = `${source.origin.connectorId}\u0000${source.publicationId}`;
        if (connectorPublicationIds.has(connectorPublicationKey)) {
            context.addIssue({
                code: 'custom',
                path: ['sources', index],
                message: 'A connector cannot link the same publication more than once'
            });
        }
        connectorPublicationIds.add(connectorPublicationKey);
        if (publicationIds.has(source.publicationId)) {
            context.addIssue({
                code: 'custom',
                path: ['sources', index, 'publicationId'],
                message: 'Publication IDs must be unique within a composition'
            });
        }
        publicationIds.add(source.publicationId);
    });
    if (lock.defaultLayoutSourceLinkId !== null && !linkIds.has(lock.defaultLayoutSourceLinkId)) {
        context.addIssue({
            code: 'custom',
            path: ['defaultLayoutSourceLinkId'],
            message: 'The default layout source must be a connector-linked source in the composition lock'
        });
    }
    const rootSourceIds = directSources.map((source) => source.sourceId);
    for (const issue of (0, source_lock_validation_js_1.getPublishedMetahubSourceGraphIssues)(lock.sources, rootSourceIds)) {
        context.addIssue({ code: 'custom', path: issue.path, message: issue.message });
    }
});
const compareSourcePreference = (left, right) => {
    if (left.origin.kind === 'connector' && right.origin.kind !== 'connector')
        return -1;
    if (left.origin.kind !== 'connector' && right.origin.kind === 'connector')
        return 1;
    if (left.origin.kind === 'connector' && right.origin.kind === 'connector') {
        return (left.origin.connectorSortOrder - right.origin.connectorSortOrder ||
            (0, sort_js_1.compareStrings)(left.origin.connectorId, right.origin.connectorId) ||
            left.origin.publicationSortOrder - right.origin.publicationSortOrder ||
            (0, sort_js_1.compareStrings)(left.origin.linkId, right.origin.linkId));
    }
    return (0, sort_js_1.compareStrings)(left.namespace, right.namespace) || (0, sort_js_1.compareStrings)(left.sourceId, right.sourceId);
};
const sortSourcesTopologically = (sources) => {
    const sourceById = new Map(sources.map((source) => [source.sourceId, source]));
    const pendingDependencyCount = new Map(sources.map((source) => [source.sourceId, source.dependencies.length]));
    const dependents = new Map();
    sources.forEach((source) => {
        source.dependencies.forEach((dependency) => {
            const parentIds = dependents.get(dependency.sourceId) ?? [];
            parentIds.push(source.sourceId);
            dependents.set(dependency.sourceId, parentIds);
        });
    });
    const ready = sources.filter((source) => pendingDependencyCount.get(source.sourceId) === 0).sort(compareSourcePreference);
    const sorted = [];
    while (ready.length > 0) {
        const source = ready.shift();
        if (!source)
            continue;
        sorted.push(source);
        for (const parentId of dependents.get(source.sourceId) ?? []) {
            const remaining = (pendingDependencyCount.get(parentId) ?? 0) - 1;
            pendingDependencyCount.set(parentId, remaining);
            if (remaining === 0) {
                const parent = sourceById.get(parentId);
                if (parent) {
                    ready.push(parent);
                    ready.sort(compareSourcePreference);
                }
            }
        }
    }
    return sorted.map((source) => ({
        ...source,
        dependencies: [...source.dependencies].sort((left, right) => (0, sort_js_1.compareStrings)(left.namespace, right.namespace) || (0, sort_js_1.compareStrings)(left.sourceId, right.sourceId))
    }));
};
/** Validates and serializes a complete source graph in deterministic dependency-first order. */
const normalizePublicationCompositionLock = (input) => {
    const lock = exports.publicationCompositionLockSchema.parse(input);
    return { ...lock, sources: sortSourcesTopologically(lock.sources) };
};
exports.normalizePublicationCompositionLock = normalizePublicationCompositionLock;
