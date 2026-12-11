"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uiExtensionManifestSchema = exports.uiExtensionDeclarationSchema = exports.rendererMetadataSchema = exports.rendererCompatibilitySchema = exports.localizedLabelSchema = exports.UI_EXTENSION_HOST_SERVICES = exports.UI_EXTENSION_CAPABILITIES = exports.UI_EXTENSION_SLOTS = exports.UI_EXTENSION_MANIFEST_SCHEMA_VERSION = void 0;
const zod_1 = require("zod");
const ringo_js_1 = require("../playcanvas/ringo.js");
exports.UI_EXTENSION_MANIFEST_SCHEMA_VERSION = 1;
exports.UI_EXTENSION_SLOTS = ['toolbar', 'panel', 'overlay', 'status'];
exports.UI_EXTENSION_CAPABILITIES = ['actions', 'forms', 'notifications'];
exports.UI_EXTENSION_HOST_SERVICES = [ringo_js_1.PLAYCANVAS_RINGO_V1_HOST_SERVICE, ringo_js_1.PLAYCANVAS_RINGO_HOST_SERVICE];
const identifierPattern = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*(?![\s\S])/;
const localeTagPattern = /^[a-z]{2,3}(?:-[A-Z]{2})?(?![\s\S])/;
const rendererKeySchema = zod_1.z.string().min(1).max(96).regex(identifierPattern);
const extensionIdSchema = zod_1.z.string().min(1).max(96).regex(identifierPattern);
const positiveVersionSchema = zod_1.z.number().int().positive().safe();
exports.localizedLabelSchema = zod_1.z
    .object({
    defaultValue: zod_1.z.string().trim().min(1).max(160),
    localized: zod_1.z.record(zod_1.z.string().regex(localeTagPattern), zod_1.z.string().trim().min(1).max(160)).optional()
})
    .strict();
exports.rendererCompatibilitySchema = zod_1.z
    .object({
    hostContractVersion: positiveVersionSchema,
    browserAdapterAbiVersion: positiveVersionSchema
})
    .strict();
exports.rendererMetadataSchema = zod_1.z
    .object({
    rendererKey: rendererKeySchema,
    label: exports.localizedLabelSchema,
    compatibility: exports.rendererCompatibilitySchema
})
    .strict();
exports.uiExtensionDeclarationSchema = zod_1.z
    .object({
    moduleId: extensionIdSchema,
    label: exports.localizedLabelSchema,
    slots: zod_1.z.array(zod_1.z.enum(exports.UI_EXTENSION_SLOTS)).min(1).max(exports.UI_EXTENSION_SLOTS.length),
    /** Presentation features only; these declarations grant no host authority. */
    capabilities: zod_1.z.array(zod_1.z.enum(exports.UI_EXTENSION_CAPABILITIES)).min(1).max(exports.UI_EXTENSION_CAPABILITIES.length),
    /** Optional services describe requested host seams; they grant no authority and may be absent at runtime. */
    optionalHostServices: zod_1.z.array(zod_1.z.enum(exports.UI_EXTENSION_HOST_SERVICES)).max(exports.UI_EXTENSION_HOST_SERVICES.length).optional()
})
    .strict()
    .superRefine((extension, context) => {
    if (new Set(extension.slots).size !== extension.slots.length) {
        context.addIssue({ code: 'custom', path: ['slots'], message: 'Extension slots must be unique' });
    }
    if (new Set(extension.capabilities).size !== extension.capabilities.length) {
        context.addIssue({ code: 'custom', path: ['capabilities'], message: 'Extension capabilities must be unique' });
    }
    if (extension.optionalHostServices && new Set(extension.optionalHostServices).size !== extension.optionalHostServices.length) {
        context.addIssue({ code: 'custom', path: ['optionalHostServices'], message: 'Optional host services must be unique' });
    }
});
exports.uiExtensionManifestSchema = zod_1.z
    .object({
    schemaVersion: zod_1.z.literal(exports.UI_EXTENSION_MANIFEST_SCHEMA_VERSION),
    renderer: exports.rendererMetadataSchema,
    extensions: zod_1.z.array(exports.uiExtensionDeclarationSchema).max(128)
})
    .strict()
    .superRefine((manifest, context) => {
    const moduleIds = new Set();
    manifest.extensions.forEach((extension, index) => {
        if (moduleIds.has(extension.moduleId)) {
            context.addIssue({
                code: 'custom',
                path: ['extensions', index, 'moduleId'],
                message: 'Extension module identifiers must be unique within a manifest'
            });
        }
        moduleIds.add(extension.moduleId);
    });
});
