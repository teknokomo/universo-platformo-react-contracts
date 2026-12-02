import type { PLAYCANVAS_EDITOR_PACKAGE_NAME, PLAYCANVAS_PROJECT_SCHEMA_VERSION, PLAYCANVAS_PROJECT_SNAPSHOT_SCHEMA_VERSION, PLAYCANVAS_RUNTIME_MANIFEST_SCHEMA_VERSION } from './constants.js';
import type { PlayCanvasAssetType, PlayCanvasFileRecoveryStatus, PlayCanvasProjectCompatibilityStatus, PlayCanvasScriptKind } from './constants.js';
import type { PlayCanvasFileReference } from './file-reference.js';
import type { VersionedLocalizedContent } from './localized.js';
export interface PlayCanvasProjectPackageRef {
    packageName: typeof PLAYCANVAS_EDITOR_PACKAGE_NAME;
    version: string | null;
    compatibilityStatus: PlayCanvasProjectCompatibilityStatus;
    compatibilityNotes?: Record<string, unknown>;
}
export interface PlayCanvasProject {
    schemaVersion: typeof PLAYCANVAS_PROJECT_SCHEMA_VERSION;
    id: string;
    codename: VersionedLocalizedContent<string>;
    displayName: VersionedLocalizedContent<string>;
    description?: VersionedLocalizedContent<string> | null;
    packageRef: PlayCanvasProjectPackageRef;
    settings: Record<string, unknown>;
    defaultSceneId?: string | null;
    publicationConfig: Record<string, unknown>;
}
export interface PlayCanvasScene {
    id: string;
    projectId: string;
    codename: VersionedLocalizedContent<string>;
    displayName: VersionedLocalizedContent<string>;
    payloadSchemaVersion: string;
    payload?: Record<string, unknown> | null;
    payloadFile?: PlayCanvasFileReference | null;
    checksum?: string | null;
    sortOrder: number;
    publish: boolean;
}
export interface PlayCanvasAsset {
    id: string;
    projectId: string;
    stableAssetId: string;
    type: PlayCanvasAssetType;
    name: string;
    virtualPath: string[];
    file?: PlayCanvasFileReference | null;
    metadata: Record<string, unknown>;
    publish: boolean;
}
export interface PlayCanvasScriptAsset {
    id: string;
    assetId: string;
    moduleId?: string | null;
    moduleCodename?: string | null;
    moduleSourcePath?: string | null;
    scriptName: string;
    scriptKind: PlayCanvasScriptKind;
    parsedAttributes: Record<string, unknown>;
    parseStatus: PlayCanvasFileRecoveryStatus;
    parseDiagnostics?: Record<string, unknown> | null;
}
export interface PlayCanvasSceneScriptBinding {
    id: string;
    sceneId: string;
    sceneEntityStableId: string;
    scriptAssetId: string;
    scriptName: string;
    attributeValues: Record<string, unknown>;
    bindingSchemaVersion: string;
    platformoEntityId?: string | null;
    sortOrder: number;
    enabled: boolean;
}
export interface PlayCanvasGeneratedArtifact {
    id: string;
    scriptAssetId: string;
    sourceModuleId?: string | null;
    sourceModuleCodename?: string | null;
    sourceModulePath?: string | null;
    sourceChecksum?: string | null;
    outputFile: PlayCanvasFileReference;
    scriptName: string;
    moduleExportName?: string | null;
    scriptKind: PlayCanvasScriptKind;
    parseStatus: PlayCanvasFileRecoveryStatus;
    generatedAt?: string | null;
    parsedAt?: string | null;
}
export interface PlayCanvasSourceFile {
    id: string;
    projectId: string;
    stableSourceFileId: string;
    name: string;
    virtualPath: string[];
    file: PlayCanvasFileReference;
    scriptKind: PlayCanvasScriptKind;
    checksum?: string | null;
    parsedAttributes: Record<string, unknown>;
    parseStatus: PlayCanvasFileRecoveryStatus;
    parseDiagnostics?: Record<string, unknown> | null;
    publish: boolean;
}
export interface PlayCanvasRuntimeAssetManifest {
    id: string;
    type: PlayCanvasAssetType;
    name: string;
    url?: string | null;
    hash?: string | null;
    mime?: string | null;
    size?: number | null;
}
export interface PlayCanvasRuntimeScriptManifest {
    id: string;
    scriptName: string;
    scriptKind: PlayCanvasScriptKind;
    artifactUrl?: string | null;
    artifactHash?: string | null;
    moduleId?: string | null;
    moduleCodename?: string | null;
    attributes: Record<string, unknown>;
    attributeValues?: Record<string, unknown>;
    sceneEntityStableId?: string | null;
}
export interface PlayCanvasRuntimeManifest {
    schemaVersion: typeof PLAYCANVAS_RUNTIME_MANIFEST_SCHEMA_VERSION;
    projectId: string;
    sceneId?: string | null;
    checksum: string;
    assets: PlayCanvasRuntimeAssetManifest[];
    scripts: PlayCanvasRuntimeScriptManifest[];
    metadata?: Record<string, unknown>;
}
export interface PlayCanvasPublishedRuntimeManifestSummary {
    projectId: string;
    sceneId?: string | null;
    checksum: string;
    runtimeManifest: PlayCanvasRuntimeManifest;
    publishedAt?: string | null;
}
export interface PlayCanvasProjectSnapshotSection {
    schemaVersion: typeof PLAYCANVAS_PROJECT_SNAPSHOT_SCHEMA_VERSION;
    projects: PlayCanvasProject[];
    scenes: PlayCanvasScene[];
    assets: PlayCanvasAsset[];
    scriptAssets: PlayCanvasScriptAsset[];
    sceneScriptBindings: PlayCanvasSceneScriptBinding[];
    generatedArtifacts: PlayCanvasGeneratedArtifact[];
    sourceFiles?: PlayCanvasSourceFile[];
    runtimeManifests?: PlayCanvasRuntimeManifest[];
}
export interface PlayCanvasProjectSummary {
    id: string;
    displayName: VersionedLocalizedContent<string>;
    codename: VersionedLocalizedContent<string>;
    version: number;
    defaultSceneId?: string | null;
    compatibilityStatus: PlayCanvasProjectCompatibilityStatus;
    status: PlayCanvasFileRecoveryStatus;
    sceneCount: number;
    assetCount: number;
    scriptCount: number;
    generatedArtifactCount: number;
    publishable: boolean;
}
export interface CreatePlayCanvasProjectRequest {
    codename?: VersionedLocalizedContent<string>;
    displayName: VersionedLocalizedContent<string>;
    description?: VersionedLocalizedContent<string> | null;
    packageVersion?: string | null;
}
export interface UpdatePlayCanvasProjectSettingsRequest {
    displayName?: VersionedLocalizedContent<string>;
    description?: VersionedLocalizedContent<string> | null;
    settings?: Record<string, unknown>;
    defaultSceneId?: string | null;
}
