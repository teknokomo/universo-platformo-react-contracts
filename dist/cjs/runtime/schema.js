"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runtimeSchemaDescriptorSchema = exports.RUNTIME_SCHEMA_DESCRIPTOR_FORMAT_VERSION = void 0;
exports.parseRuntimeSchemaDescriptor = parseRuntimeSchemaDescriptor;
exports.canonicalRuntimeJson = canonicalRuntimeJson;
const zod_1 = require("zod");
const serializable_js_1 = require("./serializable.js");
exports.RUNTIME_SCHEMA_DESCRIPTOR_FORMAT_VERSION = 1;
const schemaIdPattern = /^(?:[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*)$(?![\s\S])/u;
const schemaVersionPattern = /^(?:\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?)$(?![\s\S])/u;
const boundedCountSchema = zod_1.z.number().int().min(0).max(512);
const boundedStringLengthSchema = zod_1.z.number().int().min(0).max(8192);
const runtimeSchemaNodeSchema = zod_1.z.lazy(() => zod_1.z.union([
    zod_1.z.object({ type: zod_1.z.literal('null') }).strict(),
    zod_1.z.object({ type: zod_1.z.literal('boolean') }).strict(),
    zod_1.z
        .object({
        type: zod_1.z.literal('number'),
        minimum: zod_1.z.number().finite().optional(),
        maximum: zod_1.z.number().finite().optional(),
        integer: zod_1.z.boolean().optional()
    })
        .strict()
        .superRefine((node, context) => {
        if (node.minimum !== undefined && node.maximum !== undefined && node.minimum > node.maximum) {
            context.addIssue({ code: 'custom', message: 'Runtime schema number minimum must not exceed maximum' });
        }
    }),
    zod_1.z
        .object({
        type: zod_1.z.literal('string'),
        minLength: boundedStringLengthSchema.optional(),
        maxLength: boundedStringLengthSchema.optional()
    })
        .strict()
        .superRefine((node, context) => {
        if (node.minLength !== undefined && node.maxLength !== undefined && node.minLength > node.maxLength) {
            context.addIssue({ code: 'custom', message: 'Runtime schema string minimum length must not exceed maximum' });
        }
    }),
    zod_1.z
        .object({
        type: zod_1.z.literal('array'),
        items: runtimeSchemaNodeSchema,
        minItems: boundedCountSchema.optional(),
        maxItems: boundedCountSchema.optional()
    })
        .strict()
        .superRefine((node, context) => {
        if (node.minItems !== undefined && node.maxItems !== undefined && node.minItems > node.maxItems) {
            context.addIssue({ code: 'custom', message: 'Runtime schema array minimum must not exceed maximum' });
        }
    }),
    zod_1.z
        .object({
        type: zod_1.z.literal('object'),
        properties: zod_1.z.record(zod_1.z.string().max(128), runtimeSchemaNodeSchema),
        required: zod_1.z.array(zod_1.z.string().max(128)).max(256).optional(),
        additionalProperties: zod_1.z.boolean().optional()
    })
        .strict()
        .superRefine((node, context) => {
        if (node.required) {
            const required = new Set();
            for (const property of node.required) {
                if (required.has(property)) {
                    context.addIssue({ code: 'custom', message: 'Runtime schema required properties must be unique' });
                    continue;
                }
                required.add(property);
                if (!Object.hasOwn(node.properties, property)) {
                    context.addIssue({ code: 'custom', message: 'Runtime schema required properties must be declared' });
                }
            }
        }
    })
]));
const runtimeSchemaDescriptorObjectSchema = zod_1.z
    .object({
    format: zod_1.z.literal('universo-runtime-schema'),
    formatVersion: zod_1.z.literal(exports.RUNTIME_SCHEMA_DESCRIPTOR_FORMAT_VERSION),
    schemaId: zod_1.z.string().min(1).max(128).regex(schemaIdPattern),
    schemaVersion: zod_1.z.string().min(1).max(64).regex(schemaVersionPattern),
    root: runtimeSchemaNodeSchema
})
    .strict();
exports.runtimeSchemaDescriptorSchema = (0, serializable_js_1.createSafeRuntimeJsonInputSchema)(serializable_js_1.RUNTIME_SCHEMA_JSON_LIMITS)
    .pipe(runtimeSchemaDescriptorObjectSchema)
    .transform((value) => value);
function parseRuntimeSchemaDescriptor(input) {
    return exports.runtimeSchemaDescriptorSchema.parse(input);
}
function canonicalRuntimeJson(value) {
    return (0, serializable_js_1.canonicalizeRuntimeJsonValue)(value, serializable_js_1.RUNTIME_SCHEMA_JSON_LIMITS).json;
}
