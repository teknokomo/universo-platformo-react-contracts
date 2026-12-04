import { z } from 'zod';
import { PLAYCANVAS_PROJECT_FILE_ROOT } from './constants.js';
import type { PlayCanvasFileRecoveryStatus } from './constants.js';
/** Runtime artifacts use bounded base64 data URLs rather than arbitrary origins. */
export declare const isPortablePlayCanvasRuntimeDataUrl: (value: string) => boolean;
/** Script artifacts are imported as ESM and therefore require a JavaScript MIME. */
export declare const isPortablePlayCanvasScriptDataUrl: (value: string) => boolean;
export interface PlayCanvasFileReference {
    provider: 'local' | 's3' | (string & {});
    root: typeof PLAYCANVAS_PROJECT_FILE_ROOT;
    path: string;
    hash?: string | null;
    size?: number | null;
    mime?: string | null;
    storageClass?: string | null;
    status?: PlayCanvasFileRecoveryStatus;
    snapshotContentBase64?: string | null;
}
type PlayCanvasFileReferenceShape = {
    path: string;
    mime?: string | null | undefined;
};
export declare const isPlayCanvasJsonFileReference: (file: PlayCanvasFileReferenceShape) => boolean;
export declare const isPlayCanvasScriptFileReference: (file: PlayCanvasFileReferenceShape) => boolean;
export declare const isPlayCanvasImageFileReference: (file: PlayCanvasFileReferenceShape) => boolean;
export declare const isPlayCanvasScenePayloadFileReference: (file: PlayCanvasFileReferenceShape) => boolean;
export declare const isPlayCanvasAssetFileReference: (file: PlayCanvasFileReferenceShape) => boolean;
export declare const isPlayCanvasGeneratedArtifactFileReference: (file: PlayCanvasFileReferenceShape) => boolean;
export declare const isPlayCanvasSourceFileReference: (file: PlayCanvasFileReferenceShape) => boolean;
export declare const playCanvasFileReferenceSchema: z.ZodObject<{
    provider: z.ZodString;
    root: z.ZodLiteral<"playcanvas-projects">;
    path: z.ZodString;
    hash: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    size: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    mime: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
        "application/json": "application/json";
        "text/javascript": "text/javascript";
        "application/javascript": "application/javascript";
        "image/png": "image/png";
        "image/jpeg": "image/jpeg";
        "image/webp": "image/webp";
        "text/css": "text/css";
        "text/html": "text/html";
        "text/plain": "text/plain";
    }>>>;
    storageClass: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    status: z.ZodOptional<z.ZodEnum<{
        ready: "ready";
        missing: "missing";
        checksumMismatch: "checksumMismatch";
        unsupportedType: "unsupportedType";
        deferredProvider: "deferredProvider";
        regenerable: "regenerable";
        publishBlocking: "publishBlocking";
    }>>;
    snapshotContentBase64: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
export {};
