import { z } from 'zod';
export type RuntimeSerializableValue = null | boolean | number | string | readonly RuntimeSerializableValue[] | {
    readonly [key: string]: RuntimeSerializableValue;
};
export interface RuntimeJsonLimits {
    readonly maxBytes: number;
    readonly maxDepth: number;
    readonly maxNodes: number;
    readonly maxStringLength: number;
    readonly maxArrayLength: number;
    readonly maxObjectProperties: number;
}
export declare const RUNTIME_SCHEMA_JSON_LIMITS: RuntimeJsonLimits;
export declare const RUNTIME_COMMAND_JSON_LIMITS: RuntimeJsonLimits;
export interface CanonicalRuntimeJson {
    readonly value: RuntimeSerializableValue;
    readonly json: string;
    readonly byteLength: number;
}
export declare function canonicalizeRuntimeJsonValue(value: unknown, limits: RuntimeJsonLimits): CanonicalRuntimeJson;
export declare function createSafeRuntimeJsonInputSchema(limits: RuntimeJsonLimits): z.ZodType<unknown>;
