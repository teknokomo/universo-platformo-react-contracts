import { z } from 'zod';
/** Version checked before the host allocates an engine resource for an adapter. */
export const PLAYCANVAS_HOST_CONTRACT_VERSION = 3;
/** Current version of the neutral browser adapter descriptor and lifecycle ABI. */
export const BROWSER_ADAPTER_ABI_VERSION = 3;
/** Compatibility metadata required to identify and verify a browser adapter artifact. */
export const playCanvasBrowserAdapterDescriptorSchema = z
    .object({
    /** ABI version implemented by this adapter. */
    adapterAbiVersion: z.literal(BROWSER_ADAPTER_ABI_VERSION),
    /** Stable, product-neutral identifier assigned by the adapter owner. */
    productId: z.string().min(1),
    /** Version of the product implementation carried by the adapter. */
    productVersion: z.string().min(1),
    /** Wire or message protocol version used by the adapter. */
    protocolVersion: z.number().int().positive(),
    /** Fingerprint identifying the data schema expected by the adapter. */
    schemaFingerprint: z.string().min(1),
    /** Lowercase, 64-character hexadecimal SHA-256 digest of the adapter artifact. */
    artifactHash: z.string().regex(/^[a-f0-9]{64}$/)
})
    .strict();
