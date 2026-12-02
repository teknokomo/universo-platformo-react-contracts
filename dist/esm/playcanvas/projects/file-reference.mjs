import { z } from 'zod';
import { PLAYCANVAS_PROJECT_ALLOWED_MIME_TYPES, PLAYCANVAS_PROJECT_ASSET_PATH_SEGMENT, PLAYCANVAS_PROJECT_FILE_BASE64_MAX_CHARS, PLAYCANVAS_PROJECT_FILE_MAX_BYTES, PLAYCANVAS_PROJECT_FILE_ROOT, PLAYCANVAS_PROJECT_GENERATED_PATH_SEGMENT, PLAYCANVAS_PROJECT_JSON_EXTENSIONS, PLAYCANVAS_PROJECT_JSON_MIME_TYPES, PLAYCANVAS_PROJECT_SCENE_PATH_SEGMENT, PLAYCANVAS_PROJECT_SCRIPT_EXTENSIONS, PLAYCANVAS_PROJECT_SCRIPT_MIME_TYPES, PLAYCANVAS_PROJECT_SOURCEFILES_PATH_SEGMENT, PLAYCANVAS_FILE_RECOVERY_STATUSES } from './constants.mjs';
const runtimeDataUrlHeaderPattern = /^data:[A-Za-z0-9!#$&^_.+-]+\/[A-Za-z0-9!#$&^_.+-]+(?:;[A-Za-z0-9!#$&^_.+-]+(?:=[A-Za-z0-9!#$&^_.+/%-]*)?)*;base64$/i;
const runtimeBase64Pattern = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
/** Runtime artifacts use bounded base64 data URLs rather than arbitrary origins. */
export const isPortablePlayCanvasRuntimeDataUrl = (value) => {
    const separatorIndex = value.indexOf(',');
    if (separatorIndex < 0)
        return false;
    const header = value.slice(0, separatorIndex);
    const payload = value.slice(separatorIndex + 1);
    return (runtimeDataUrlHeaderPattern.test(header) &&
        payload.length > 0 &&
        payload.length <= PLAYCANVAS_PROJECT_FILE_BASE64_MAX_CHARS &&
        runtimeBase64Pattern.test(payload));
};
/** Script artifacts are imported as ESM and therefore require a JavaScript MIME. */
export const isPortablePlayCanvasScriptDataUrl = (value) => {
    if (!isPortablePlayCanvasRuntimeDataUrl(value))
        return false;
    const separatorIndex = value.indexOf(',');
    const header = value.slice(0, separatorIndex);
    return /^data:text\/(?:javascript|ecmascript)(?:;[A-Za-z0-9!#$&^_.+-]+(?:=[A-Za-z0-9!#$&^_.+/%-]*)?)*;base64$/i.test(header);
};
const lowerPlayCanvasPath = (path) => path.trim().toLowerCase();
const hasPlayCanvasExtension = (file, extensions) => {
    const path = lowerPlayCanvasPath(file.path);
    return extensions.some((extension) => path.endsWith(extension));
};
const hasPlayCanvasMime = (file, mimes) => file.mime != null && mimes.includes(file.mime);
const hasPlayCanvasExtensionMimePair = (file, pairs) => {
    const path = lowerPlayCanvasPath(file.path);
    const extension = Object.keys(pairs).find((candidate) => path.endsWith(candidate));
    return extension != null && file.mime != null && (pairs[extension]?.includes(file.mime) ?? false);
};
const imageExtensionMimePairs = {
    '.png': ['image/png'],
    '.jpg': ['image/jpeg'],
    '.jpeg': ['image/jpeg'],
    '.webp': ['image/webp']
};
export const isPlayCanvasJsonFileReference = (file) => hasPlayCanvasExtension(file, PLAYCANVAS_PROJECT_JSON_EXTENSIONS) && hasPlayCanvasMime(file, PLAYCANVAS_PROJECT_JSON_MIME_TYPES);
export const isPlayCanvasScriptFileReference = (file) => hasPlayCanvasExtension(file, PLAYCANVAS_PROJECT_SCRIPT_EXTENSIONS) && hasPlayCanvasMime(file, PLAYCANVAS_PROJECT_SCRIPT_MIME_TYPES);
export const isPlayCanvasImageFileReference = (file) => hasPlayCanvasExtensionMimePair(file, imageExtensionMimePairs);
export const isPlayCanvasScenePayloadFileReference = (file) => lowerPlayCanvasPath(file.path).includes(PLAYCANVAS_PROJECT_SCENE_PATH_SEGMENT) && isPlayCanvasJsonFileReference(file);
export const isPlayCanvasAssetFileReference = (file) => lowerPlayCanvasPath(file.path).includes(PLAYCANVAS_PROJECT_ASSET_PATH_SEGMENT);
export const isPlayCanvasGeneratedArtifactFileReference = (file) => lowerPlayCanvasPath(file.path).includes(PLAYCANVAS_PROJECT_GENERATED_PATH_SEGMENT) && isPlayCanvasScriptFileReference(file);
export const isPlayCanvasSourceFileReference = (file) => lowerPlayCanvasPath(file.path).includes(PLAYCANVAS_PROJECT_SOURCEFILES_PATH_SEGMENT) && isPlayCanvasScriptFileReference(file);
const sha256Schema = z.string().regex(/^[a-f0-9]{64}$/i);
const strictBase64Schema = z
    .string()
    .min(1)
    .max(PLAYCANVAS_PROJECT_FILE_BASE64_MAX_CHARS)
    .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/);
const playCanvasMimeSchema = z.enum(PLAYCANVAS_PROJECT_ALLOWED_MIME_TYPES);
export const playCanvasFileReferenceSchema = z.object({
    provider: z.string().min(1),
    root: z.literal(PLAYCANVAS_PROJECT_FILE_ROOT),
    path: z.string().min(1),
    hash: sha256Schema.nullable().optional(),
    size: z.number().int().nonnegative().max(PLAYCANVAS_PROJECT_FILE_MAX_BYTES).nullable().optional(),
    mime: playCanvasMimeSchema.nullable().optional(),
    storageClass: z.string().min(1).nullable().optional(),
    status: z.enum(PLAYCANVAS_FILE_RECOVERY_STATUSES).optional(),
    snapshotContentBase64: strictBase64Schema.nullable().optional()
});
