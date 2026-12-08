import { z } from 'zod';
export declare const METAHUB_SOURCE_RELATIONSHIP_MODES: readonly ["linked", "copy", "fork"];
export declare const METAHUB_SOURCE_MERGE_POLICIES: readonly ["detached", "explicit-preview-merge-only"];
export declare const metahubIdentityRemapSchema: z.ZodObject<{
    from: z.ZodString;
    to: z.ZodString;
}, z.core.$strict>;
export declare const metahubSourceRelationshipSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    mode: z.ZodLiteral<"linked">;
    connectorId: z.ZodString;
    linkId: z.ZodString;
    sourceGraph: z.ZodObject<{
        schemaVersion: z.ZodLiteral<1>;
        rootSourceIds: z.ZodArray<z.ZodString>;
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
        }, z.core.$strict>>;
    }, z.core.$strict>;
    updatePolicy: z.ZodEnum<{
        pinned: "pinned";
        track: "track";
    }>;
    sourceMutation: z.ZodLiteral<"read-only">;
}, z.core.$strict>, z.ZodObject<{
    mode: z.ZodLiteral<"copy">;
    targetMetahubId: z.ZodString;
    sourceGraph: z.ZodObject<{
        schemaVersion: z.ZodLiteral<1>;
        rootSourceIds: z.ZodArray<z.ZodString>;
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
        }, z.core.$strict>>;
    }, z.core.$strict>;
    identityMap: z.ZodArray<z.ZodObject<{
        from: z.ZodString;
        to: z.ZodString;
    }, z.core.$strict>>;
    sourceMutation: z.ZodLiteral<"read-only">;
    upstreamUpdates: z.ZodLiteral<"detached">;
}, z.core.$strict>, z.ZodObject<{
    mode: z.ZodLiteral<"fork">;
    targetMetahubId: z.ZodString;
    sourceGraph: z.ZodObject<{
        schemaVersion: z.ZodLiteral<1>;
        rootSourceIds: z.ZodArray<z.ZodString>;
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
        }, z.core.$strict>>;
    }, z.core.$strict>;
    identityMap: z.ZodArray<z.ZodObject<{
        from: z.ZodString;
        to: z.ZodString;
    }, z.core.$strict>>;
    sourceMutation: z.ZodLiteral<"read-only">;
    upstreamUpdates: z.ZodLiteral<"explicit-preview-merge-only">;
}, z.core.$strict>], "mode">;
export type MetahubIdentityRemap = z.infer<typeof metahubIdentityRemapSchema>;
export type MetahubSourceRelationship = z.infer<typeof metahubSourceRelationshipSchema>;
