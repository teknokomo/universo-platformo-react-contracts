import { z } from 'zod';
export type { RuntimeSerializableValue } from './serializable.js';
export declare const RUNTIME_SCHEMA_DESCRIPTOR_FORMAT_VERSION: 1;
export type RuntimeSchemaNode = {
    readonly type: 'null';
} | {
    readonly type: 'boolean';
} | {
    readonly type: 'number';
    readonly minimum?: number;
    readonly maximum?: number;
    readonly integer?: boolean;
} | {
    readonly type: 'string';
    readonly minLength?: number;
    readonly maxLength?: number;
} | {
    readonly type: 'array';
    readonly items: RuntimeSchemaNode;
    readonly minItems?: number;
    readonly maxItems?: number;
} | {
    readonly type: 'object';
    readonly properties: Readonly<Record<string, RuntimeSchemaNode>>;
    readonly required?: readonly string[];
    readonly additionalProperties?: boolean;
};
export interface RuntimeSchemaDescriptor {
    readonly format: 'universo-runtime-schema';
    readonly formatVersion: typeof RUNTIME_SCHEMA_DESCRIPTOR_FORMAT_VERSION;
    readonly schemaId: string;
    readonly schemaVersion: string;
    readonly root: RuntimeSchemaNode;
}
export declare const runtimeSchemaDescriptorSchema: z.ZodPipe<z.ZodPipe<z.ZodType<unknown, unknown, z.core.$ZodTypeInternals<unknown, unknown>>, z.ZodObject<{
    format: z.ZodLiteral<"universo-runtime-schema">;
    formatVersion: z.ZodLiteral<1>;
    schemaId: z.ZodString;
    schemaVersion: z.ZodString;
    root: z.ZodType<RuntimeSchemaNode, unknown, z.core.$ZodTypeInternals<RuntimeSchemaNode, unknown>>;
}, z.core.$strict>>, z.ZodTransform<RuntimeSchemaDescriptor, {
    format: "universo-runtime-schema";
    formatVersion: 1;
    schemaId: string;
    schemaVersion: string;
    root: RuntimeSchemaNode;
}>>;
export declare function parseRuntimeSchemaDescriptor(input: unknown): RuntimeSchemaDescriptor;
export declare function canonicalRuntimeJson(value: unknown): string;
