"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RUNTIME_COMMAND_JSON_LIMITS = exports.RUNTIME_SCHEMA_JSON_LIMITS = void 0;
exports.canonicalizeRuntimeJsonValue = canonicalizeRuntimeJsonValue;
exports.createSafeRuntimeJsonInputSchema = createSafeRuntimeJsonInputSchema;
const zod_1 = require("zod");
exports.RUNTIME_SCHEMA_JSON_LIMITS = Object.freeze({
    maxBytes: 64 * 1024,
    maxDepth: 16,
    maxNodes: 2048,
    maxStringLength: 8192,
    maxArrayLength: 512,
    maxObjectProperties: 256
});
exports.RUNTIME_COMMAND_JSON_LIMITS = Object.freeze({
    maxBytes: 16 * 1024,
    maxDepth: 8,
    maxNodes: 512,
    maxStringLength: 4096,
    maxArrayLength: 128,
    maxObjectProperties: 64
});
function canonicalizeRuntimeJsonValue(value, limits) {
    let nodeCount = 0;
    const activeObjects = new WeakSet();
    const visit = (candidate, depth) => {
        if (depth > limits.maxDepth)
            throw new TypeError('Runtime JSON exceeds the maximum nesting depth');
        nodeCount += 1;
        if (nodeCount > limits.maxNodes)
            throw new TypeError('Runtime JSON exceeds the maximum node count');
        if (candidate === null || typeof candidate === 'boolean')
            return candidate;
        if (typeof candidate === 'string') {
            if (candidate.length > limits.maxStringLength)
                throw new TypeError('Runtime JSON string exceeds the maximum length');
            return candidate;
        }
        if (typeof candidate === 'number') {
            if (!Number.isFinite(candidate))
                throw new TypeError('Runtime JSON numbers must be finite');
            return Object.is(candidate, -0) ? 0 : candidate;
        }
        if (typeof candidate !== 'object')
            throw new TypeError('Runtime JSON contains an unsupported value');
        if (activeObjects.has(candidate))
            throw new TypeError('Runtime JSON must not contain cycles');
        activeObjects.add(candidate);
        try {
            if (Array.isArray(candidate)) {
                if (Object.getPrototypeOf(candidate) !== Array.prototype)
                    throw new TypeError('Runtime JSON arrays must have a safe prototype');
                if (candidate.length > limits.maxArrayLength)
                    throw new TypeError('Runtime JSON array exceeds the maximum length');
                const ownKeys = Reflect.ownKeys(candidate);
                if (ownKeys.length !== candidate.length + 1 || ownKeys.some((key) => typeof key !== 'string')) {
                    throw new TypeError('Runtime JSON arrays must not have custom or symbol properties');
                }
                const items = [];
                for (let index = 0; index < candidate.length; index += 1) {
                    const descriptor = Object.getOwnPropertyDescriptor(candidate, String(index));
                    if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) {
                        throw new TypeError('Runtime JSON arrays must be dense data arrays');
                    }
                    items.push(visit(descriptor.value, depth + 1));
                }
                return items;
            }
            const prototype = Object.getPrototypeOf(candidate);
            if (prototype !== Object.prototype && prototype !== null) {
                throw new TypeError('Runtime JSON objects must have a plain or null prototype');
            }
            const ownKeys = Reflect.ownKeys(candidate);
            if (ownKeys.length > limits.maxObjectProperties)
                throw new TypeError('Runtime JSON object exceeds the maximum property count');
            if (ownKeys.some((key) => typeof key !== 'string'))
                throw new TypeError('Runtime JSON objects must not contain symbol keys');
            const keys = ownKeys.sort(compareKeys);
            const copy = Object.create(null);
            for (const key of keys) {
                if (key === '__proto__')
                    throw new TypeError('Runtime JSON objects must not contain unsafe prototype keys');
                if (key.length > 128)
                    throw new TypeError('Runtime JSON object key exceeds the maximum length');
                const descriptor = Object.getOwnPropertyDescriptor(candidate, key);
                if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) {
                    throw new TypeError('Runtime JSON objects must contain only enumerable data properties');
                }
                Object.defineProperty(copy, key, {
                    value: visit(descriptor.value, depth + 1),
                    enumerable: true,
                    configurable: true,
                    writable: true
                });
            }
            return copy;
        }
        finally {
            activeObjects.delete(candidate);
        }
    };
    const safeValue = visit(value, 0);
    const json = serializeCanonicalValue(safeValue);
    const byteLength = new TextEncoder().encode(json).byteLength;
    if (byteLength > limits.maxBytes)
        throw new TypeError('Runtime JSON exceeds the maximum serialized size');
    return { value: safeValue, json, byteLength };
}
function createSafeRuntimeJsonInputSchema(limits) {
    return zod_1.z.unknown().transform((input, context) => {
        try {
            return canonicalizeRuntimeJsonValue(input, limits).value;
        }
        catch (error) {
            context.addIssue({
                code: 'custom',
                message: error instanceof Error ? error.message : 'Invalid serializable runtime JSON'
            });
            return zod_1.z.NEVER;
        }
    });
}
function compareKeys(left, right) {
    return left < right ? -1 : left > right ? 1 : 0;
}
function serializeCanonicalValue(value) {
    if (value === null || typeof value !== 'object') {
        const serialized = JSON.stringify(value);
        if (serialized === undefined)
            throw new TypeError('Runtime JSON contains an unsupported value');
        return serialized;
    }
    if (Array.isArray(value))
        return `[${value.map((item) => serializeCanonicalValue(item)).join(',')}]`;
    const objectValue = value;
    const keys = Object.keys(objectValue).sort(compareKeys);
    return `{${keys.map((key) => `${JSON.stringify(key)}:${serializeCanonicalValue(objectValue[key])}`).join(',')}}`;
}
