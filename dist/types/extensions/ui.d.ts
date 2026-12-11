import { z } from 'zod';
import { type PlayCanvasRingoClient } from '../playcanvas/ringo.js';
export declare const UI_EXTENSION_MANIFEST_SCHEMA_VERSION: 1;
export declare const UI_EXTENSION_SLOTS: readonly ["toolbar", "panel", "overlay", "status"];
export declare const UI_EXTENSION_CAPABILITIES: readonly ["actions", "forms", "notifications"];
export declare const UI_EXTENSION_HOST_SERVICES: readonly ["ringo.messaging.v1", "ringo.messaging.v2"];
export declare const localizedLabelSchema: z.ZodObject<{
    defaultValue: z.ZodString;
    localized: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strict>;
export declare const rendererCompatibilitySchema: z.ZodObject<{
    hostContractVersion: z.ZodNumber;
    browserAdapterAbiVersion: z.ZodNumber;
}, z.core.$strict>;
export declare const rendererMetadataSchema: z.ZodObject<{
    rendererKey: z.ZodString;
    label: z.ZodObject<{
        defaultValue: z.ZodString;
        localized: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strict>;
    compatibility: z.ZodObject<{
        hostContractVersion: z.ZodNumber;
        browserAdapterAbiVersion: z.ZodNumber;
    }, z.core.$strict>;
}, z.core.$strict>;
export declare const uiExtensionDeclarationSchema: z.ZodObject<{
    moduleId: z.ZodString;
    label: z.ZodObject<{
        defaultValue: z.ZodString;
        localized: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strict>;
    slots: z.ZodArray<z.ZodEnum<{
        status: "status";
        toolbar: "toolbar";
        panel: "panel";
        overlay: "overlay";
    }>>;
    capabilities: z.ZodArray<z.ZodEnum<{
        actions: "actions";
        forms: "forms";
        notifications: "notifications";
    }>>;
    optionalHostServices: z.ZodOptional<z.ZodArray<z.ZodEnum<{
        "ringo.messaging.v1": "ringo.messaging.v1";
        "ringo.messaging.v2": "ringo.messaging.v2";
    }>>>;
}, z.core.$strict>;
export declare const uiExtensionManifestSchema: z.ZodObject<{
    schemaVersion: z.ZodLiteral<1>;
    renderer: z.ZodObject<{
        rendererKey: z.ZodString;
        label: z.ZodObject<{
            defaultValue: z.ZodString;
            localized: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strict>;
        compatibility: z.ZodObject<{
            hostContractVersion: z.ZodNumber;
            browserAdapterAbiVersion: z.ZodNumber;
        }, z.core.$strict>;
    }, z.core.$strict>;
    extensions: z.ZodArray<z.ZodObject<{
        moduleId: z.ZodString;
        label: z.ZodObject<{
            defaultValue: z.ZodString;
            localized: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        }, z.core.$strict>;
        slots: z.ZodArray<z.ZodEnum<{
            status: "status";
            toolbar: "toolbar";
            panel: "panel";
            overlay: "overlay";
        }>>;
        capabilities: z.ZodArray<z.ZodEnum<{
            actions: "actions";
            forms: "forms";
            notifications: "notifications";
        }>>;
        optionalHostServices: z.ZodOptional<z.ZodArray<z.ZodEnum<{
            "ringo.messaging.v1": "ringo.messaging.v1";
            "ringo.messaging.v2": "ringo.messaging.v2";
        }>>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LocalizedLabel = z.infer<typeof localizedLabelSchema>;
export type RendererCompatibility = z.infer<typeof rendererCompatibilitySchema>;
export type RendererMetadata = z.infer<typeof rendererMetadataSchema>;
export type UiExtensionDeclaration = z.infer<typeof uiExtensionDeclarationSchema>;
export type UiExtensionManifest = z.infer<typeof uiExtensionManifestSchema>;
export type UiExtensionHostService = (typeof UI_EXTENSION_HOST_SERVICES)[number];
/** Runtime context is injected by the trusted host after authorization; optional services may be unavailable. */
export interface UiExtensionRuntimeContext {
    readonly ringo?: PlayCanvasRingoClient;
}
