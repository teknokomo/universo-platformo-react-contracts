import { z } from 'zod';
import { PLAYCANVAS_EDITOR_PACKAGE_NAME, PLAYCANVAS_PROJECT_COMPATIBILITY_STATUSES, PLAYCANVAS_PROJECT_SCHEMA_VERSION, PLAYCANVAS_PROJECT_SNAPSHOT_SCHEMA_VERSION, PLAYCANVAS_RUNTIME_MANIFEST_SCHEMA_VERSION, PLAYCANVAS_ASSET_TYPES, PLAYCANVAS_FILE_RECOVERY_STATUSES, PLAYCANVAS_SCRIPT_KINDS } from './constants.mjs';
import { isPlayCanvasSourceFileReference, playCanvasFileReferenceSchema } from './file-reference.mjs';
import { playCanvasProjectMetadataSchema, playCanvasProjectParsedAttributesSchema, playCanvasProjectPayloadSchema, playCanvasProjectSettingsSchema } from './json.mjs';
import { CodenameVLCSchema, LocalizedStringOptionalSchema, LocalizedStringSchema } from './localized.mjs';
const sha256Schema = z.string().regex(/^[a-f0-9]{64}$/i);
export const playCanvasProjectSchema = z.object({
    schemaVersion: z.literal(PLAYCANVAS_PROJECT_SCHEMA_VERSION),
    id: z.string().uuid(),
    codename: CodenameVLCSchema,
    displayName: LocalizedStringSchema,
    description: LocalizedStringOptionalSchema,
    packageRef: z.object({
        packageName: z.literal(PLAYCANVAS_EDITOR_PACKAGE_NAME),
        version: z.string().min(1).nullable(),
        compatibilityStatus: z.enum(PLAYCANVAS_PROJECT_COMPATIBILITY_STATUSES),
        compatibilityNotes: playCanvasProjectMetadataSchema.optional()
    }),
    settings: playCanvasProjectSettingsSchema,
    defaultSceneId: z.string().uuid().nullable().optional(),
    publicationConfig: playCanvasProjectMetadataSchema
});
export const playCanvasRuntimeManifestSchema = z.object({
    schemaVersion: z.literal(PLAYCANVAS_RUNTIME_MANIFEST_SCHEMA_VERSION),
    projectId: z.string().uuid(),
    sceneId: z.string().uuid().nullable().optional(),
    checksum: z.string().min(1),
    assets: z.array(z.object({
        id: z.string().min(1),
        type: z.enum(PLAYCANVAS_ASSET_TYPES),
        name: z.string().min(1),
        url: z.string().min(1).nullable().optional(),
        hash: z.string().min(1).nullable().optional(),
        mime: z.string().min(1).nullable().optional(),
        size: z.number().int().nonnegative().nullable().optional()
    })),
    scripts: z.array(z.object({
        id: z.string().min(1),
        scriptName: z.string().min(1),
        scriptKind: z.enum(PLAYCANVAS_SCRIPT_KINDS),
        artifactUrl: z.string().min(1).nullable().optional(),
        artifactHash: sha256Schema.nullable().optional(),
        moduleId: z.string().uuid().nullable().optional(),
        moduleCodename: z.string().min(1).nullable().optional(),
        attributes: playCanvasProjectParsedAttributesSchema,
        attributeValues: playCanvasProjectParsedAttributesSchema.optional(),
        sceneEntityStableId: z.string().min(1).nullable().optional()
    })),
    metadata: playCanvasProjectMetadataSchema.optional()
});
export const playCanvasSceneSchema = z.object({
    id: z.string().uuid(),
    projectId: z.string().uuid(),
    codename: CodenameVLCSchema,
    displayName: LocalizedStringSchema,
    payloadSchemaVersion: z.string().min(1).max(40),
    payload: playCanvasProjectPayloadSchema.nullable().optional(),
    payloadFile: playCanvasFileReferenceSchema.nullable().optional(),
    checksum: sha256Schema.nullable().optional(),
    sortOrder: z.number().int(),
    publish: z.boolean()
});
export const playCanvasAssetSchema = z.object({
    id: z.string().uuid(),
    projectId: z.string().uuid(),
    stableAssetId: z.string().min(1).max(160),
    type: z.enum(PLAYCANVAS_ASSET_TYPES),
    name: z.string().min(1).max(255),
    virtualPath: z.array(z.string().min(1).max(160)).max(32),
    file: playCanvasFileReferenceSchema.nullable().optional(),
    metadata: playCanvasProjectMetadataSchema,
    publish: z.boolean()
});
export const playCanvasScriptAssetSchema = z.object({
    id: z.string().uuid(),
    assetId: z.string().uuid(),
    moduleId: z.string().uuid().nullable().optional(),
    moduleCodename: z.string().min(1).max(160).nullable().optional(),
    moduleSourcePath: z.string().min(1).max(512).nullable().optional(),
    scriptName: z.string().min(1).max(160),
    scriptKind: z.enum(PLAYCANVAS_SCRIPT_KINDS),
    parsedAttributes: playCanvasProjectParsedAttributesSchema,
    parseStatus: z.enum(PLAYCANVAS_FILE_RECOVERY_STATUSES),
    parseDiagnostics: playCanvasProjectMetadataSchema.nullable().optional()
});
export const playCanvasSceneScriptBindingSchema = z.object({
    id: z.string().uuid(),
    sceneId: z.string().uuid(),
    sceneEntityStableId: z.string().min(1).max(255),
    scriptAssetId: z.string().uuid(),
    scriptName: z.string().min(1).max(160),
    attributeValues: playCanvasProjectParsedAttributesSchema,
    bindingSchemaVersion: z.string().min(1).max(40),
    platformoEntityId: z.string().uuid().nullable().optional(),
    sortOrder: z.number().int(),
    enabled: z.boolean()
});
export const playCanvasGeneratedArtifactSchema = z.object({
    id: z.string().uuid(),
    scriptAssetId: z.string().uuid(),
    sourceModuleId: z.string().uuid().nullable().optional(),
    sourceModuleCodename: z.string().min(1).max(160).nullable().optional(),
    sourceModulePath: z.string().min(1).max(512).nullable().optional(),
    sourceChecksum: sha256Schema.nullable().optional(),
    outputFile: playCanvasFileReferenceSchema,
    scriptName: z.string().min(1).max(160),
    moduleExportName: z.string().min(1).max(160).nullable().optional(),
    scriptKind: z.enum(PLAYCANVAS_SCRIPT_KINDS),
    parseStatus: z.enum(PLAYCANVAS_FILE_RECOVERY_STATUSES),
    generatedAt: z.string().datetime().nullable().optional(),
    parsedAt: z.string().datetime().nullable().optional()
});
export const playCanvasSourceFileSchema = z.object({
    id: z.string().uuid(),
    projectId: z.string().uuid(),
    stableSourceFileId: z.string().min(1).max(160),
    name: z.string().min(1).max(255),
    virtualPath: z.array(z.string().min(1).max(160)).max(32),
    file: playCanvasFileReferenceSchema.refine((file) => isPlayCanvasSourceFileReference({ path: file.path, mime: file.mime }), 'PlayCanvas source files must be JavaScript files under the sourcefiles namespace'),
    scriptKind: z.enum(PLAYCANVAS_SCRIPT_KINDS),
    checksum: sha256Schema.nullable().optional(),
    parsedAttributes: playCanvasProjectParsedAttributesSchema,
    parseStatus: z.enum(PLAYCANVAS_FILE_RECOVERY_STATUSES),
    parseDiagnostics: playCanvasProjectMetadataSchema.nullable().optional(),
    publish: z.boolean()
});
export const playCanvasProjectSnapshotSectionSchema = z.object({
    schemaVersion: z.literal(PLAYCANVAS_PROJECT_SNAPSHOT_SCHEMA_VERSION),
    projects: z.array(playCanvasProjectSchema),
    scenes: z.array(playCanvasSceneSchema),
    assets: z.array(playCanvasAssetSchema),
    scriptAssets: z.array(playCanvasScriptAssetSchema),
    sceneScriptBindings: z.array(playCanvasSceneScriptBindingSchema),
    generatedArtifacts: z.array(playCanvasGeneratedArtifactSchema),
    sourceFiles: z.array(playCanvasSourceFileSchema).optional(),
    runtimeManifests: z.array(playCanvasRuntimeManifestSchema).optional()
});
