import { z } from 'zod';
export declare const PUBLICATION_COMPOSITION_LOCK_SCHEMA_VERSION: 1;
export declare const PUBLICATION_COMPOSITION_ORDER_POLICY: "connector-publication-topological-order-v1";
export declare const PUBLICATION_SOURCE_UPDATE_POLICIES: readonly ["pinned", "track"];
export declare const PUBLICATION_SOURCE_ACCESS_STATES: readonly ["available", "revoked", "unavailable"];
export declare const publicationCompositionSourceSchema: z.ZodObject<{
    sourceId: z.ZodString;
    namespace: z.ZodString;
    owner: z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"user">;
        id: z.ZodString;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"workspace">;
        id: z.ZodString;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"organization">;
        id: z.ZodString;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"platform">;
        id: z.ZodString;
    }, z.core.$strict>], "kind">;
    sourceMetahubId: z.ZodString;
    publicationId: z.ZodString;
    publicationVersionId: z.ZodString;
    snapshotHash: z.ZodString;
    dependencies: z.ZodArray<z.ZodObject<{
        sourceId: z.ZodString;
        namespace: z.ZodString;
        sourceMetahubId: z.ZodString;
        publicationId: z.ZodString;
        publicationVersionId: z.ZodString;
        snapshotHash: z.ZodString;
        required: z.ZodBoolean;
    }, z.core.$strict>>;
    origin: z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"connector">;
        connectorId: z.ZodString;
        linkId: z.ZodString;
        connectorSortOrder: z.ZodNumber;
        publicationSortOrder: z.ZodNumber;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"dependency">;
    }, z.core.$strict>], "kind">;
    accessState: z.ZodEnum<{
        unavailable: "unavailable";
        available: "available";
        revoked: "revoked";
    }>;
    updatePolicy: z.ZodEnum<{
        pinned: "pinned";
        track: "track";
    }>;
}, z.core.$strict>;
export declare const publicationCompositionLockSchema: z.ZodObject<{
    schemaVersion: z.ZodLiteral<1>;
    orderPolicy: z.ZodLiteral<"connector-publication-topological-order-v1">;
    sources: z.ZodArray<z.ZodObject<{
        sourceId: z.ZodString;
        namespace: z.ZodString;
        owner: z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"user">;
            id: z.ZodString;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"workspace">;
            id: z.ZodString;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"organization">;
            id: z.ZodString;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"platform">;
            id: z.ZodString;
        }, z.core.$strict>], "kind">;
        sourceMetahubId: z.ZodString;
        publicationId: z.ZodString;
        publicationVersionId: z.ZodString;
        snapshotHash: z.ZodString;
        dependencies: z.ZodArray<z.ZodObject<{
            sourceId: z.ZodString;
            namespace: z.ZodString;
            sourceMetahubId: z.ZodString;
            publicationId: z.ZodString;
            publicationVersionId: z.ZodString;
            snapshotHash: z.ZodString;
            required: z.ZodBoolean;
        }, z.core.$strict>>;
        origin: z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"connector">;
            connectorId: z.ZodString;
            linkId: z.ZodString;
            connectorSortOrder: z.ZodNumber;
            publicationSortOrder: z.ZodNumber;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"dependency">;
        }, z.core.$strict>], "kind">;
        accessState: z.ZodEnum<{
            unavailable: "unavailable";
            available: "available";
            revoked: "revoked";
        }>;
        updatePolicy: z.ZodEnum<{
            pinned: "pinned";
            track: "track";
        }>;
    }, z.core.$strict>>;
    defaultLayoutSourceLinkId: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export type PublicationCompositionSource = z.infer<typeof publicationCompositionSourceSchema>;
export type PublicationCompositionLock = z.infer<typeof publicationCompositionLockSchema>;
/** Validates and serializes a complete source graph in deterministic dependency-first order. */
export declare const normalizePublicationCompositionLock: (input: unknown) => PublicationCompositionLock;
