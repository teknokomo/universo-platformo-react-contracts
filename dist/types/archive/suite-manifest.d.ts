import { z } from 'zod';
export declare const SUITE_ARCHIVE_MANIFEST_VERSION: 1;
export declare const MAX_SUITE_ARCHIVE_FILES = 20000;
export declare const MAX_SUITE_ARCHIVE_SOURCE_LOCKS = 1000;
export declare const MAX_SUITE_ARCHIVE_FILE_BYTES: number;
export declare const MAX_SUITE_ARCHIVE_BYTES: number;
export declare const MAX_SUITE_ARCHIVE_COMPRESSION_RATIO = 100;
export declare const SUITE_ARCHIVE_DATA_CATEGORIES: readonly ["metahub-publications", "applications", "application-records", "workspace-records", "assets", "authored-content", "identity-and-permissions", "credentials-and-secrets"];
export declare const suiteArchiveDataCategorySchema: z.ZodObject<{
    category: z.ZodEnum<{
        assets: "assets";
        "metahub-publications": "metahub-publications";
        applications: "applications";
        "application-records": "application-records";
        "workspace-records": "workspace-records";
        "authored-content": "authored-content";
        "identity-and-permissions": "identity-and-permissions";
        "credentials-and-secrets": "credentials-and-secrets";
    }>;
    state: z.ZodEnum<{
        "not-selected": "not-selected";
        "not-exported": "not-exported";
        "present-empty": "present-empty";
        present: "present";
    }>;
    itemCount: z.ZodNumber;
}, z.core.$strict>;
export declare const suiteArchiveFileEntrySchema: z.ZodObject<{
    path: z.ZodString;
    kind: z.ZodEnum<{
        scene: "scene";
        "metahub-snapshot": "metahub-snapshot";
        "application-release": "application-release";
        asset: "asset";
        "module-source": "module-source";
        "playcanvas-project": "playcanvas-project";
        "seed-data": "seed-data";
    }>;
    mediaType: z.ZodString;
    size: z.ZodNumber;
    compressedSize: z.ZodNumber;
    sha256: z.ZodString;
    sourceId: z.ZodString;
    revision: z.ZodString;
    ownerId: z.ZodString;
    references: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export declare const suiteArchiveApplicationSchema: z.ZodObject<{
    sourceApplicationId: z.ZodString;
    applicationKey: z.ZodString;
    sourceKind: z.ZodEnum<{
        application: "application";
        publication: "publication";
    }>;
    sourceCompositionLock: z.ZodObject<{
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
}, z.core.$strict>;
export declare const suiteArchiveApplicationLinkSchema: z.ZodObject<{
    consumerApplicationKey: z.ZodString;
    providerApplicationKey: z.ZodString;
    capability: z.ZodLiteral<"messaging.conversations">;
    contractVersion: z.ZodEnum<{
        1: "1";
        2: "2";
    }>;
}, z.core.$strict>;
export declare const suiteArchiveMetahubSchema: z.ZodObject<{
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
export declare const suiteArchiveManifestSchema: z.ZodObject<{
    archiveVersion: z.ZodLiteral<1>;
    generatedAt: z.ZodString;
    platformContractAbiVersion: z.ZodNumber;
    productArtifacts: z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        revision: z.ZodString;
        adapterSha256: z.ZodString;
        browserUiSha256: z.ZodNullable<z.ZodString>;
        contractAbiVersion: z.ZodNumber;
    }, z.core.$strict>>;
    packages: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        version: z.ZodString;
        integrity: z.ZodString;
    }, z.core.$strict>>;
    sourceLocks: z.ZodArray<z.ZodObject<{
        schemaVersion: z.ZodLiteral<1>;
        sources: z.ZodArray<z.ZodObject<{
            sourceId: z.ZodString;
            revision: z.ZodString;
            files: z.ZodArray<z.ZodObject<{
                path: z.ZodString;
                sha256: z.ZodString;
            }, z.core.$strict>>;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
    applications: z.ZodArray<z.ZodObject<{
        sourceApplicationId: z.ZodString;
        applicationKey: z.ZodString;
        sourceKind: z.ZodEnum<{
            application: "application";
            publication: "publication";
        }>;
        sourceCompositionLock: z.ZodObject<{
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
    }, z.core.$strict>>;
    applicationLinks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        consumerApplicationKey: z.ZodString;
        providerApplicationKey: z.ZodString;
        capability: z.ZodLiteral<"messaging.conversations">;
        contractVersion: z.ZodEnum<{
            1: "1";
            2: "2";
        }>;
    }, z.core.$strict>>>;
    metahubs: z.ZodArray<z.ZodObject<{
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
    metahubRootSourceIds: z.ZodArray<z.ZodString>;
    dataCategories: z.ZodArray<z.ZodObject<{
        category: z.ZodEnum<{
            assets: "assets";
            "metahub-publications": "metahub-publications";
            applications: "applications";
            "application-records": "application-records";
            "workspace-records": "workspace-records";
            "authored-content": "authored-content";
            "identity-and-permissions": "identity-and-permissions";
            "credentials-and-secrets": "credentials-and-secrets";
        }>;
        state: z.ZodEnum<{
            "not-selected": "not-selected";
            "not-exported": "not-exported";
            "present-empty": "present-empty";
            present: "present";
        }>;
        itemCount: z.ZodNumber;
    }, z.core.$strict>>;
    files: z.ZodArray<z.ZodObject<{
        path: z.ZodString;
        kind: z.ZodEnum<{
            scene: "scene";
            "metahub-snapshot": "metahub-snapshot";
            "application-release": "application-release";
            asset: "asset";
            "module-source": "module-source";
            "playcanvas-project": "playcanvas-project";
            "seed-data": "seed-data";
        }>;
        mediaType: z.ZodString;
        size: z.ZodNumber;
        compressedSize: z.ZodNumber;
        sha256: z.ZodString;
        sourceId: z.ZodString;
        revision: z.ZodString;
        ownerId: z.ZodString;
        references: z.ZodArray<z.ZodString>;
    }, z.core.$strict>>;
    totalCompressedBytes: z.ZodNumber;
    totalUncompressedBytes: z.ZodNumber;
}, z.core.$strict>;
export type SuiteArchiveDataCategory = z.infer<typeof suiteArchiveDataCategorySchema>;
export type SuiteArchiveFileEntry = z.infer<typeof suiteArchiveFileEntrySchema>;
export type SuiteArchiveApplication = z.infer<typeof suiteArchiveApplicationSchema>;
export type SuiteArchiveMetahub = z.infer<typeof suiteArchiveMetahubSchema>;
export type SuiteArchiveManifest = z.infer<typeof suiteArchiveManifestSchema>;
