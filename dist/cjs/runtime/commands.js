"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runtimeCommandResultSchema = exports.RUNTIME_COMMAND_SCOPES = exports.RUNTIME_COMMAND_CONTRACT_VERSION = void 0;
exports.createRuntimeCommandEnvelopeSchema = createRuntimeCommandEnvelopeSchema;
exports.parseRuntimeCommandEnvelope = parseRuntimeCommandEnvelope;
exports.parseRuntimeCommandResult = parseRuntimeCommandResult;
const zod_1 = require("zod");
const serializable_js_1 = require("./serializable.js");
exports.RUNTIME_COMMAND_CONTRACT_VERSION = 1;
exports.RUNTIME_COMMAND_SCOPES = ['runtime', 'session'];
const UUID_V7_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u;
const COMMAND_NAME_PATTERN = /^(?:[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*)$(?![\s\S])/u;
const SUPPORTED_COMMAND_LIST_LIMIT = 64;
function createRuntimeCommandEnvelopeSchema(supportedCommandNames) {
    const allowedNames = validateCommandNames(supportedCommandNames);
    const commandEnvelopeSchema = zod_1.z
        .object({
        contractVersion: zod_1.z.literal(exports.RUNTIME_COMMAND_CONTRACT_VERSION),
        operationId: zod_1.z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
        scope: zod_1.z.enum(exports.RUNTIME_COMMAND_SCOPES),
        commandName: zod_1.z
            .string()
            .min(1)
            .max(80)
            .refine((name) => allowedNames.has(name), 'Unsupported runtime command name'),
        payload: zod_1.z.record(zod_1.z.string().max(128), zod_1.z.unknown())
    })
        .strict();
    return (0, serializable_js_1.createSafeRuntimeJsonInputSchema)(serializable_js_1.RUNTIME_COMMAND_JSON_LIMITS)
        .pipe(commandEnvelopeSchema)
        .transform((value) => value);
}
function parseRuntimeCommandEnvelope(input, supportedCommandNames) {
    return createRuntimeCommandEnvelopeSchema(supportedCommandNames).parse(input);
}
const commandErrorSchema = zod_1.z
    .object({
    code: zod_1.z.enum(['invalid-command', 'invalid-scope', 'unauthorized', 'conflict', 'not-found', 'failed'])
})
    .strict();
const runtimeCommandResultObjectSchema = zod_1.z.discriminatedUnion('status', [
    zod_1.z
        .object({
        contractVersion: zod_1.z.literal(exports.RUNTIME_COMMAND_CONTRACT_VERSION),
        operationId: zod_1.z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
        status: zod_1.z.literal('accepted'),
        result: zod_1.z.unknown().optional()
    })
        .strict(),
    zod_1.z
        .object({
        contractVersion: zod_1.z.literal(exports.RUNTIME_COMMAND_CONTRACT_VERSION),
        operationId: zod_1.z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
        status: zod_1.z.literal('completed'),
        result: zod_1.z.unknown().optional()
    })
        .strict(),
    zod_1.z
        .object({
        contractVersion: zod_1.z.literal(exports.RUNTIME_COMMAND_CONTRACT_VERSION),
        operationId: zod_1.z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
        status: zod_1.z.literal('rejected'),
        error: commandErrorSchema
    })
        .strict()
]);
exports.runtimeCommandResultSchema = (0, serializable_js_1.createSafeRuntimeJsonInputSchema)(serializable_js_1.RUNTIME_COMMAND_JSON_LIMITS)
    .pipe(runtimeCommandResultObjectSchema)
    .transform((value) => value);
function parseRuntimeCommandResult(input) {
    return exports.runtimeCommandResultSchema.parse(input);
}
function validateCommandNames(commandNames) {
    if (!Array.isArray(commandNames) || Object.getPrototypeOf(commandNames) !== Array.prototype) {
        throw new TypeError('Supported runtime command names must be a plain array');
    }
    if (commandNames.length === 0 || commandNames.length > SUPPORTED_COMMAND_LIST_LIMIT) {
        throw new TypeError(`Supported runtime command names must contain 1 to ${SUPPORTED_COMMAND_LIST_LIMIT} names`);
    }
    const names = new Set();
    for (const name of commandNames) {
        if (typeof name !== 'string' || name.length > 80 || !COMMAND_NAME_PATTERN.test(name)) {
            throw new TypeError('Supported runtime command names must use the canonical lowercase name format');
        }
        if (names.has(name))
            throw new TypeError('Supported runtime command names must be unique');
        names.add(name);
    }
    return names;
}
