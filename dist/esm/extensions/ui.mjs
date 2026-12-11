import { z } from 'zod';
import { PLAYCANVAS_RINGO_HOST_SERVICE, PLAYCANVAS_RINGO_V1_HOST_SERVICE } from '../playcanvas/ringo.mjs';
export const UI_EXTENSION_MANIFEST_SCHEMA_VERSION = 1;
export const UI_EXTENSION_SLOTS = ['toolbar', 'panel', 'overlay', 'status'];
export const UI_EXTENSION_CAPABILITIES = ['actions', 'forms', 'notifications'];
export const UI_EXTENSION_HOST_SERVICES = [PLAYCANVAS_RINGO_V1_HOST_SERVICE, PLAYCANVAS_RINGO_HOST_SERVICE];
const identifierPattern = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*(?![\s\S])/;
const localeTagPattern = /^[a-z]{2,3}(?:-[A-Z]{2})?(?![\s\S])/;
const rendererKeySchema = z.string().min(1).max(96).regex(identifierPattern);
const extensionIdSchema = z.string().min(1).max(96).regex(identifierPattern);
const positiveVersionSchema = z.number().int().positive().safe();
export const localizedLabelSchema = z
    .object({
    defaultValue: z.string().trim().min(1).max(160),
    localized: z.record(z.string().regex(localeTagPattern), z.string().trim().min(1).max(160)).optional()
})
    .strict();
export const rendererCompatibilitySchema = z
    .object({
    hostContractVersion: positiveVersionSchema,
    browserAdapterAbiVersion: positiveVersionSchema
})
    .strict();
export const rendererMetadataSchema = z
    .object({
    rendererKey: rendererKeySchema,
    label: localizedLabelSchema,
    compatibility: rendererCompatibilitySchema
})
    .strict();
export const uiExtensionDeclarationSchema = z
    .object({
    moduleId: extensionIdSchema,
    label: localizedLabelSchema,
    slots: z.array(z.enum(UI_EXTENSION_SLOTS)).min(1).max(UI_EXTENSION_SLOTS.length),
    /** Presentation features only; these declarations grant no host authority. */
    capabilities: z.array(z.enum(UI_EXTENSION_CAPABILITIES)).min(1).max(UI_EXTENSION_CAPABILITIES.length),
    /** Optional services describe requested host seams; they grant no authority and may be absent at runtime. */
    optionalHostServices: z.array(z.enum(UI_EXTENSION_HOST_SERVICES)).max(UI_EXTENSION_HOST_SERVICES.length).optional()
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
export const uiExtensionManifestSchema = z
    .object({
    schemaVersion: z.literal(UI_EXTENSION_MANIFEST_SCHEMA_VERSION),
    renderer: rendererMetadataSchema,
    extensions: z.array(uiExtensionDeclarationSchema).max(128)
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
