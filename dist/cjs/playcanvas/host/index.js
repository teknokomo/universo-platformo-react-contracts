"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playCanvasBrowserAdapterDescriptorSchema = exports.BROWSER_ADAPTER_ABI_VERSION = exports.PLAYCANVAS_HOST_CONTRACT_VERSION = exports.playCanvasRuntimeHostEventSchema = exports.PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION = void 0;
exports.parsePlayCanvasRuntimeHostEvent = parsePlayCanvasRuntimeHostEvent;
const zod_1 = require("zod");
const serializable_js_1 = require("../../runtime/serializable.js");
exports.PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION = 1;
const HOST_EVENT_UUID_V7_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u;
const HOST_EVENT_NAME_PATTERN = /^(?:[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*)$(?![\s\S])/u;
/** Validates the strict envelope and canonical bounded JSON before a host callback runs. */
exports.playCanvasRuntimeHostEventSchema = (0, serializable_js_1.createSafeRuntimeJsonInputSchema)(serializable_js_1.RUNTIME_COMMAND_JSON_LIMITS)
    .pipe(zod_1.z
    .object({
    contractVersion: zod_1.z.literal(exports.PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION),
    operationId: zod_1.z.string().regex(HOST_EVENT_UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
    eventType: zod_1.z.string().max(80).regex(HOST_EVENT_NAME_PATTERN),
    aggregateType: zod_1.z.string().max(80).regex(HOST_EVENT_NAME_PATTERN),
    aggregateId: zod_1.z.string().min(1).max(128),
    occurredAt: zod_1.z.string().max(30).datetime({ offset: false }),
    payload: zod_1.z.record(zod_1.z.string().max(128), zod_1.z.unknown())
})
    .strict())
    .transform((value) => value);
function parsePlayCanvasRuntimeHostEvent(input) {
    return exports.playCanvasRuntimeHostEventSchema.parse(input);
}
/** Version checked before the host allocates an engine resource for an adapter. */
exports.PLAYCANVAS_HOST_CONTRACT_VERSION = 3;
/** Current version of the neutral browser adapter descriptor and lifecycle ABI. */
exports.BROWSER_ADAPTER_ABI_VERSION = 3;
/** Compatibility metadata required to identify and verify a browser adapter artifact. */
exports.playCanvasBrowserAdapterDescriptorSchema = zod_1.z
    .object({
    /** ABI version implemented by this adapter. */
    adapterAbiVersion: zod_1.z.literal(exports.BROWSER_ADAPTER_ABI_VERSION),
    /** Stable, product-neutral identifier assigned by the adapter owner. */
    productId: zod_1.z.string().min(1),
    /** Version of the product implementation carried by the adapter. */
    productVersion: zod_1.z.string().min(1),
    /** Wire or message protocol version used by the adapter. */
    protocolVersion: zod_1.z.number().int().positive(),
    /** Fingerprint identifying the data schema expected by the adapter. */
    schemaFingerprint: zod_1.z.string().min(1),
    /** Lowercase, 64-character hexadecimal SHA-256 digest of the adapter artifact. */
    artifactHash: zod_1.z.string().regex(/^[a-f0-9]{64}$/)
})
    .strict();
