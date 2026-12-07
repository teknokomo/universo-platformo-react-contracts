import { z } from 'zod';
import { createSafeRuntimeJsonInputSchema, RUNTIME_COMMAND_JSON_LIMITS } from '../../runtime/serializable.mjs';
export const PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION = 1;
const HOST_EVENT_UUID_V7_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u;
const HOST_EVENT_NAME_PATTERN = /^(?:[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*)$(?![\s\S])/u;
/** Validates the strict envelope and canonical bounded JSON before a host callback runs. */
export const playCanvasRuntimeHostEventSchema = createSafeRuntimeJsonInputSchema(RUNTIME_COMMAND_JSON_LIMITS)
    .pipe(z
    .object({
    contractVersion: z.literal(PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION),
    operationId: z.string().regex(HOST_EVENT_UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
    eventType: z.string().max(80).regex(HOST_EVENT_NAME_PATTERN),
    aggregateType: z.string().max(80).regex(HOST_EVENT_NAME_PATTERN),
    aggregateId: z.string().min(1).max(128),
    occurredAt: z.string().max(30).datetime({ offset: false }),
    payload: z.record(z.string().max(128), z.unknown())
})
    .strict())
    .transform((value) => value);
export function parsePlayCanvasRuntimeHostEvent(input) {
    return playCanvasRuntimeHostEventSchema.parse(input);
}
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
