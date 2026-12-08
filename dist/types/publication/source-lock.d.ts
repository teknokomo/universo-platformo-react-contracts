import { z } from 'zod';
export declare const PUBLISHED_SOURCE_LOCK_SCHEMA_VERSION: 1;
export declare const PUBLISHED_METAHUB_SOURCE_GRAPH_LOCK_SCHEMA_VERSION: 1;
export declare const uuidV7IdentifierSchema: z.ZodString;
export declare const publishedMetahubNamespaceSchema: z.ZodString;
export declare const publishedMetahubOwnerSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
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
export declare const publishedMetahubDependencyLockSchema: z.ZodObject<{
    sourceId: z.ZodString;
    namespace: z.ZodString;
    sourceMetahubId: z.ZodString;
    publicationId: z.ZodString;
    publicationVersionId: z.ZodString;
    snapshotHash: z.ZodString;
    required: z.ZodBoolean;
}, z.core.$strict>;
/** Immutable identity and exact content revision for one published metahub source. */
export declare const publishedMetahubSourceLockBaseSchema: z.ZodObject<{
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
}, z.core.$strict>;
export declare const publishedMetahubSourceLockSchema: z.ZodObject<{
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
}, z.core.$strict>;
export declare const publishedMetahubSourceGraphLockSchema: z.ZodObject<{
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
export type PublishedMetahubOwner = z.infer<typeof publishedMetahubOwnerSchema>;
export type PublishedMetahubDependencyLock = z.infer<typeof publishedMetahubDependencyLockSchema>;
export type PublishedMetahubSourceLock = z.infer<typeof publishedMetahubSourceLockSchema>;
export type PublishedMetahubSourceGraphLock = z.infer<typeof publishedMetahubSourceGraphLockSchema>;
/** Canonical POSIX-relative path for a file included in a published source lock. */
export declare const publishedSourcePathSchema: z.ZodString;
export declare const publishedSourceFileLockSchema: z.ZodObject<{
    path: z.ZodString;
    sha256: z.ZodString;
}, z.core.$strict>;
export declare const publishedSourceReferenceLockSchema: z.ZodObject<{
    sourceId: z.ZodString;
    revision: z.ZodString;
    files: z.ZodArray<z.ZodObject<{
        path: z.ZodString;
        sha256: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>;
export declare const publishedSourceLockSchema: z.ZodObject<{
    schemaVersion: z.ZodLiteral<1>;
    sources: z.ZodArray<z.ZodObject<{
        sourceId: z.ZodString;
        revision: z.ZodString;
        files: z.ZodArray<z.ZodObject<{
            path: z.ZodString;
            sha256: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type PublishedSourceFileLock = z.infer<typeof publishedSourceFileLockSchema>;
export type PublishedSourceReferenceLock = z.infer<typeof publishedSourceReferenceLockSchema>;
export type PublishedSourceLock = z.infer<typeof publishedSourceLockSchema>;
/** Validates a source lock and sorts its collections for reproducible serialization. */
export declare const normalizePublishedSourceLock: (input: unknown) => PublishedSourceLock;
