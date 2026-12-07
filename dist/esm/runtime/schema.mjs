import { z } from 'zod';
import { canonicalizeRuntimeJsonValue, createSafeRuntimeJsonInputSchema, RUNTIME_SCHEMA_JSON_LIMITS } from './serializable.mjs';
export const RUNTIME_SCHEMA_DESCRIPTOR_FORMAT_VERSION = 1;
const schemaIdPattern = /^(?:[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*)$(?![\s\S])/u;
const schemaVersionPattern = /^(?:\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?)$(?![\s\S])/u;
const boundedCountSchema = z.number().int().min(0).max(512);
const boundedStringLengthSchema = z.number().int().min(0).max(8192);
const runtimeSchemaNodeSchema = z.lazy(() => z.union([
    z.object({ type: z.literal('null') }).strict(),
    z.object({ type: z.literal('boolean') }).strict(),
    z
        .object({
        type: z.literal('number'),
        minimum: z.number().finite().optional(),
        maximum: z.number().finite().optional(),
        integer: z.boolean().optional()
    })
        .strict()
        .superRefine((node, context) => {
        if (node.minimum !== undefined && node.maximum !== undefined && node.minimum > node.maximum) {
            context.addIssue({ code: 'custom', message: 'Runtime schema number minimum must not exceed maximum' });
        }
    }),
    z
        .object({
        type: z.literal('string'),
        minLength: boundedStringLengthSchema.optional(),
        maxLength: boundedStringLengthSchema.optional()
    })
        .strict()
        .superRefine((node, context) => {
        if (node.minLength !== undefined && node.maxLength !== undefined && node.minLength > node.maxLength) {
            context.addIssue({ code: 'custom', message: 'Runtime schema string minimum length must not exceed maximum' });
        }
    }),
    z
        .object({
        type: z.literal('array'),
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
    z
        .object({
        type: z.literal('object'),
        properties: z.record(z.string().max(128), runtimeSchemaNodeSchema),
        required: z.array(z.string().max(128)).max(256).optional(),
        additionalProperties: z.boolean().optional()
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
const runtimeSchemaDescriptorObjectSchema = z
    .object({
    format: z.literal('universo-runtime-schema'),
    formatVersion: z.literal(RUNTIME_SCHEMA_DESCRIPTOR_FORMAT_VERSION),
    schemaId: z.string().min(1).max(128).regex(schemaIdPattern),
    schemaVersion: z.string().min(1).max(64).regex(schemaVersionPattern),
    root: runtimeSchemaNodeSchema
})
    .strict();
export const runtimeSchemaDescriptorSchema = createSafeRuntimeJsonInputSchema(RUNTIME_SCHEMA_JSON_LIMITS)
    .pipe(runtimeSchemaDescriptorObjectSchema)
    .transform((value) => value);
export function parseRuntimeSchemaDescriptor(input) {
    return runtimeSchemaDescriptorSchema.parse(input);
}
export function canonicalRuntimeJson(value) {
    return canonicalizeRuntimeJsonValue(value, RUNTIME_SCHEMA_JSON_LIMITS).json;
}
