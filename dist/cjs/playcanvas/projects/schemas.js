"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playCanvasProjectSnapshotSectionSchema = exports.playCanvasSourceFileSchema = exports.playCanvasGeneratedArtifactSchema = exports.playCanvasSceneScriptBindingSchema = exports.playCanvasScriptAssetSchema = exports.playCanvasAssetSchema = exports.playCanvasSceneSchema = exports.playCanvasRuntimeManifestSchema = exports.playCanvasProjectSchema = void 0;
const zod_1 = require("zod");
const constants_js_1 = require("./constants.js");
const file_reference_js_1 = require("./file-reference.js");
const json_js_1 = require("./json.js");
const localized_js_1 = require("./localized.js");
const sha256Schema = zod_1.z.string().regex(/^[a-f0-9]{64}$/i);
exports.playCanvasProjectSchema = zod_1.z.object({
    schemaVersion: zod_1.z.literal(constants_js_1.PLAYCANVAS_PROJECT_SCHEMA_VERSION),
    id: zod_1.z.string().uuid(),
    codename: localized_js_1.CodenameVLCSchema,
    displayName: localized_js_1.LocalizedStringSchema,
    description: localized_js_1.LocalizedStringOptionalSchema,
    packageRef: zod_1.z.object({
        packageName: zod_1.z.literal(constants_js_1.PLAYCANVAS_EDITOR_PACKAGE_NAME),
        version: zod_1.z.string().min(1).nullable(),
        compatibilityStatus: zod_1.z.enum(constants_js_1.PLAYCANVAS_PROJECT_COMPATIBILITY_STATUSES),
        compatibilityNotes: json_js_1.playCanvasProjectMetadataSchema.optional()
    }),
    settings: json_js_1.playCanvasProjectSettingsSchema,
    defaultSceneId: zod_1.z.string().uuid().nullable().optional(),
    publicationConfig: json_js_1.playCanvasProjectMetadataSchema
});
exports.playCanvasRuntimeManifestSchema = zod_1.z.object({
    schemaVersion: zod_1.z.literal(constants_js_1.PLAYCANVAS_RUNTIME_MANIFEST_SCHEMA_VERSION),
    projectId: zod_1.z.string().uuid(),
    sceneId: zod_1.z.string().uuid().nullable().optional(),
    checksum: zod_1.z.string().min(1),
    assets: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string().min(1),
        type: zod_1.z.enum(constants_js_1.PLAYCANVAS_ASSET_TYPES),
        name: zod_1.z.string().min(1),
        url: zod_1.z.string().min(1).nullable().optional(),
        hash: zod_1.z.string().min(1).nullable().optional(),
        mime: zod_1.z.string().min(1).nullable().optional(),
        size: zod_1.z.number().int().nonnegative().nullable().optional()
    })),
    scripts: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string().min(1),
        scriptName: zod_1.z.string().min(1),
        scriptKind: zod_1.z.enum(constants_js_1.PLAYCANVAS_SCRIPT_KINDS),
        artifactUrl: zod_1.z.string().min(1).nullable().optional(),
        artifactHash: sha256Schema.nullable().optional(),
        moduleId: zod_1.z.string().uuid().nullable().optional(),
        moduleCodename: zod_1.z.string().min(1).nullable().optional(),
        attributes: json_js_1.playCanvasProjectParsedAttributesSchema,
        attributeValues: json_js_1.playCanvasProjectParsedAttributesSchema.optional(),
        sceneEntityStableId: zod_1.z.string().min(1).nullable().optional()
    })),
    metadata: json_js_1.playCanvasProjectMetadataSchema.optional()
});
exports.playCanvasSceneSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    projectId: zod_1.z.string().uuid(),
    codename: localized_js_1.CodenameVLCSchema,
    displayName: localized_js_1.LocalizedStringSchema,
    payloadSchemaVersion: zod_1.z.string().min(1).max(40),
    payload: json_js_1.playCanvasProjectPayloadSchema.nullable().optional(),
    payloadFile: file_reference_js_1.playCanvasFileReferenceSchema.nullable().optional(),
    checksum: sha256Schema.nullable().optional(),
    sortOrder: zod_1.z.number().int(),
    publish: zod_1.z.boolean()
});
exports.playCanvasAssetSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    projectId: zod_1.z.string().uuid(),
    stableAssetId: zod_1.z.string().min(1).max(160),
    type: zod_1.z.enum(constants_js_1.PLAYCANVAS_ASSET_TYPES),
    name: zod_1.z.string().min(1).max(255),
    virtualPath: zod_1.z.array(zod_1.z.string().min(1).max(160)).max(32),
    file: file_reference_js_1.playCanvasFileReferenceSchema.nullable().optional(),
    metadata: json_js_1.playCanvasProjectMetadataSchema,
    publish: zod_1.z.boolean()
});
exports.playCanvasScriptAssetSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    assetId: zod_1.z.string().uuid(),
    moduleId: zod_1.z.string().uuid().nullable().optional(),
    moduleCodename: zod_1.z.string().min(1).max(160).nullable().optional(),
    moduleSourcePath: zod_1.z.string().min(1).max(512).nullable().optional(),
    scriptName: zod_1.z.string().min(1).max(160),
    scriptKind: zod_1.z.enum(constants_js_1.PLAYCANVAS_SCRIPT_KINDS),
    parsedAttributes: json_js_1.playCanvasProjectParsedAttributesSchema,
    parseStatus: zod_1.z.enum(constants_js_1.PLAYCANVAS_FILE_RECOVERY_STATUSES),
    parseDiagnostics: json_js_1.playCanvasProjectMetadataSchema.nullable().optional()
});
exports.playCanvasSceneScriptBindingSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    sceneId: zod_1.z.string().uuid(),
    sceneEntityStableId: zod_1.z.string().min(1).max(255),
    scriptAssetId: zod_1.z.string().uuid(),
    scriptName: zod_1.z.string().min(1).max(160),
    attributeValues: json_js_1.playCanvasProjectParsedAttributesSchema,
    bindingSchemaVersion: zod_1.z.string().min(1).max(40),
    platformoEntityId: zod_1.z.string().uuid().nullable().optional(),
    sortOrder: zod_1.z.number().int(),
    enabled: zod_1.z.boolean()
});
exports.playCanvasGeneratedArtifactSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    scriptAssetId: zod_1.z.string().uuid(),
    sourceModuleId: zod_1.z.string().uuid().nullable().optional(),
    sourceModuleCodename: zod_1.z.string().min(1).max(160).nullable().optional(),
    sourceModulePath: zod_1.z.string().min(1).max(512).nullable().optional(),
    sourceChecksum: sha256Schema.nullable().optional(),
    outputFile: file_reference_js_1.playCanvasFileReferenceSchema,
    scriptName: zod_1.z.string().min(1).max(160),
    moduleExportName: zod_1.z.string().min(1).max(160).nullable().optional(),
    scriptKind: zod_1.z.enum(constants_js_1.PLAYCANVAS_SCRIPT_KINDS),
    parseStatus: zod_1.z.enum(constants_js_1.PLAYCANVAS_FILE_RECOVERY_STATUSES),
    generatedAt: zod_1.z.string().datetime().nullable().optional(),
    parsedAt: zod_1.z.string().datetime().nullable().optional()
});
exports.playCanvasSourceFileSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    projectId: zod_1.z.string().uuid(),
    stableSourceFileId: zod_1.z.string().min(1).max(160),
    name: zod_1.z.string().min(1).max(255),
    virtualPath: zod_1.z.array(zod_1.z.string().min(1).max(160)).max(32),
    file: file_reference_js_1.playCanvasFileReferenceSchema.refine((file) => (0, file_reference_js_1.isPlayCanvasSourceFileReference)({ path: file.path, mime: file.mime }), 'PlayCanvas source files must be JavaScript files under the sourcefiles namespace'),
    scriptKind: zod_1.z.enum(constants_js_1.PLAYCANVAS_SCRIPT_KINDS),
    checksum: sha256Schema.nullable().optional(),
    parsedAttributes: json_js_1.playCanvasProjectParsedAttributesSchema,
    parseStatus: zod_1.z.enum(constants_js_1.PLAYCANVAS_FILE_RECOVERY_STATUSES),
    parseDiagnostics: json_js_1.playCanvasProjectMetadataSchema.nullable().optional(),
    publish: zod_1.z.boolean()
});
exports.playCanvasProjectSnapshotSectionSchema = zod_1.z.object({
    schemaVersion: zod_1.z.literal(constants_js_1.PLAYCANVAS_PROJECT_SNAPSHOT_SCHEMA_VERSION),
    projects: zod_1.z.array(exports.playCanvasProjectSchema),
    scenes: zod_1.z.array(exports.playCanvasSceneSchema),
    assets: zod_1.z.array(exports.playCanvasAssetSchema),
    scriptAssets: zod_1.z.array(exports.playCanvasScriptAssetSchema),
    sceneScriptBindings: zod_1.z.array(exports.playCanvasSceneScriptBindingSchema),
    generatedArtifacts: zod_1.z.array(exports.playCanvasGeneratedArtifactSchema),
    sourceFiles: zod_1.z.array(exports.playCanvasSourceFileSchema).optional(),
    runtimeManifests: zod_1.z.array(exports.playCanvasRuntimeManifestSchema).optional()
});
