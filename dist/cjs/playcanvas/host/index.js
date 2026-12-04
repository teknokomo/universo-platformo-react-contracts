"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playCanvasBrowserAdapterDescriptorSchema = exports.BROWSER_ADAPTER_ABI_VERSION = exports.PLAYCANVAS_HOST_CONTRACT_VERSION = void 0;
const zod_1 = require("zod");
/** Version checked before the host allocates an engine resource for an adapter. */
exports.PLAYCANVAS_HOST_CONTRACT_VERSION = 2;
/** Current version of the neutral browser adapter descriptor and lifecycle ABI. */
exports.BROWSER_ADAPTER_ABI_VERSION = 2;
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
