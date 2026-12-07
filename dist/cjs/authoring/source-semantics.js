"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metahubSourceRelationshipSchema = exports.metahubIdentityRemapSchema = exports.METAHUB_SOURCE_MERGE_POLICIES = exports.METAHUB_SOURCE_RELATIONSHIP_MODES = void 0;
const zod_1 = require("zod");
const source_lock_js_1 = require("../publication/source-lock.js");
exports.METAHUB_SOURCE_RELATIONSHIP_MODES = ['linked', 'copy', 'fork'];
exports.METAHUB_SOURCE_MERGE_POLICIES = ['detached', 'explicit-preview-merge-only'];
exports.metahubIdentityRemapSchema = zod_1.z
    .object({
    from: source_lock_js_1.uuidV7IdentifierSchema,
    to: source_lock_js_1.uuidV7IdentifierSchema
})
    .strict();
const identityMapSchema = zod_1.z
    .array(exports.metahubIdentityRemapSchema)
    .min(1)
    .max(100_000)
    .superRefine((identityMap, context) => {
    const sourceIds = new Set();
    const targetIds = new Set();
    identityMap.forEach((mapping, index) => {
        if (mapping.from === mapping.to) {
            context.addIssue({ code: 'custom', path: [index], message: 'Copied source identities must be remapped to new UUID v7 values' });
        }
        if (sourceIds.has(mapping.from)) {
            context.addIssue({ code: 'custom', path: [index, 'from'], message: 'Source identities must be unique in an identity map' });
        }
        if (targetIds.has(mapping.to)) {
            context.addIssue({ code: 'custom', path: [index, 'to'], message: 'Target identities must be unique in an identity map' });
        }
        sourceIds.add(mapping.from);
        targetIds.add(mapping.to);
    });
    identityMap.forEach((mapping, index) => {
        if (sourceIds.has(mapping.to)) {
            context.addIssue({
                code: 'custom',
                path: [index, 'to'],
                message: 'Target identities must be fresh and must not reuse a source identity'
            });
        }
    });
});
const linkedMetahubSourceSchema = zod_1.z
    .object({
    mode: zod_1.z.literal('linked'),
    connectorId: source_lock_js_1.uuidV7IdentifierSchema,
    linkId: source_lock_js_1.uuidV7IdentifierSchema,
    sourceGraph: source_lock_js_1.publishedMetahubSourceGraphLockSchema,
    updatePolicy: zod_1.z.enum(['pinned', 'track']),
    sourceMutation: zod_1.z.literal('read-only')
})
    .strict();
const copiedMetahubSourceSchema = zod_1.z
    .object({
    mode: zod_1.z.literal('copy'),
    targetMetahubId: source_lock_js_1.uuidV7IdentifierSchema,
    sourceGraph: source_lock_js_1.publishedMetahubSourceGraphLockSchema,
    identityMap: identityMapSchema,
    sourceMutation: zod_1.z.literal('read-only'),
    upstreamUpdates: zod_1.z.literal('detached')
})
    .strict();
const forkedMetahubSourceSchema = zod_1.z
    .object({
    mode: zod_1.z.literal('fork'),
    targetMetahubId: source_lock_js_1.uuidV7IdentifierSchema,
    sourceGraph: source_lock_js_1.publishedMetahubSourceGraphLockSchema,
    identityMap: identityMapSchema,
    sourceMutation: zod_1.z.literal('read-only'),
    upstreamUpdates: zod_1.z.literal('explicit-preview-merge-only')
})
    .strict();
exports.metahubSourceRelationshipSchema = zod_1.z
    .discriminatedUnion('mode', [linkedMetahubSourceSchema, copiedMetahubSourceSchema, forkedMetahubSourceSchema])
    .superRefine((relationship, context) => {
    if (relationship.sourceGraph.rootSourceIds.length !== 1) {
        context.addIssue({
            code: 'custom',
            path: ['sourceGraph', 'rootSourceIds'],
            message: 'A source relationship must identify exactly one root source'
        });
        return;
    }
    if (relationship.mode === 'linked')
        return;
    const rootSourceId = relationship.sourceGraph.rootSourceIds[0];
    const rootSource = relationship.sourceGraph.sources.find((source) => source.sourceId === rootSourceId);
    if (!rootSource)
        return;
    const mappingsBySourceId = new Map(relationship.identityMap.map((mapping) => [mapping.from, mapping.to]));
    relationship.sourceGraph.sources.forEach((source, index) => {
        if (!mappingsBySourceId.has(source.sourceMetahubId)) {
            context.addIssue({
                code: 'custom',
                path: ['identityMap'],
                message: `The source metahub identity at sourceGraph.sources[${index}] must be remapped`
            });
        }
    });
    if (mappingsBySourceId.get(rootSource.sourceMetahubId) !== relationship.targetMetahubId) {
        context.addIssue({
            code: 'custom',
            path: ['identityMap'],
            message: 'The root source metahub identity must map to targetMetahubId'
        });
    }
});
