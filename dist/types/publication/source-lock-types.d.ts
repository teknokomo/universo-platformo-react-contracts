/** Dependency shape needed by source-graph validation without importing schema modules. */
export interface PublishedMetahubDependencyLockShape {
    readonly sourceId: string;
    readonly namespace: string;
    readonly sourceMetahubId: string;
    readonly publicationId: string;
    readonly publicationVersionId: string;
    readonly snapshotHash: string;
}
/** Source shape needed by source-graph validation without creating a schema-module cycle. */
export interface PublishedMetahubSourceLockShape {
    readonly sourceId: string;
    readonly namespace: string;
    readonly sourceMetahubId: string;
    readonly publicationId: string;
    readonly publicationVersionId: string;
    readonly snapshotHash: string;
    readonly dependencies: readonly PublishedMetahubDependencyLockShape[];
}
