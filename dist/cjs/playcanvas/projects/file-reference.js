"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playCanvasFileReferenceSchema = exports.isPlayCanvasSourceFileReference = exports.isPlayCanvasGeneratedArtifactFileReference = exports.isPlayCanvasAssetFileReference = exports.isPlayCanvasScenePayloadFileReference = exports.isPlayCanvasImageFileReference = exports.isPlayCanvasScriptFileReference = exports.isPlayCanvasJsonFileReference = exports.isPortablePlayCanvasScriptDataUrl = exports.isPortablePlayCanvasRuntimeDataUrl = void 0;
const zod_1 = require("zod");
const constants_js_1 = require("./constants.js");
const runtimeDataUrlHeaderPattern = /^data:[A-Za-z0-9!#$&^_.+-]+\/[A-Za-z0-9!#$&^_.+-]+(?:;[A-Za-z0-9!#$&^_.+-]+(?:=[A-Za-z0-9!#$&^_.+/%-]*)?)*;base64$/i;
const runtimeBase64Pattern = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
/** Runtime artifacts use bounded base64 data URLs rather than arbitrary origins. */
const isPortablePlayCanvasRuntimeDataUrl = (value) => {
    const separatorIndex = value.indexOf(',');
    if (separatorIndex < 0)
        return false;
    const header = value.slice(0, separatorIndex);
    const payload = value.slice(separatorIndex + 1);
    return (runtimeDataUrlHeaderPattern.test(header) &&
        payload.length > 0 &&
        payload.length <= constants_js_1.PLAYCANVAS_PROJECT_FILE_BASE64_MAX_CHARS &&
        runtimeBase64Pattern.test(payload));
};
exports.isPortablePlayCanvasRuntimeDataUrl = isPortablePlayCanvasRuntimeDataUrl;
/** Script artifacts are imported as ESM and therefore require a JavaScript MIME. */
const isPortablePlayCanvasScriptDataUrl = (value) => {
    if (!(0, exports.isPortablePlayCanvasRuntimeDataUrl)(value))
        return false;
    const separatorIndex = value.indexOf(',');
    const header = value.slice(0, separatorIndex);
    return /^data:text\/(?:javascript|ecmascript)(?:;[A-Za-z0-9!#$&^_.+-]+(?:=[A-Za-z0-9!#$&^_.+/%-]*)?)*;base64$/i.test(header);
};
exports.isPortablePlayCanvasScriptDataUrl = isPortablePlayCanvasScriptDataUrl;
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
const isPlayCanvasJsonFileReference = (file) => hasPlayCanvasExtension(file, constants_js_1.PLAYCANVAS_PROJECT_JSON_EXTENSIONS) && hasPlayCanvasMime(file, constants_js_1.PLAYCANVAS_PROJECT_JSON_MIME_TYPES);
exports.isPlayCanvasJsonFileReference = isPlayCanvasJsonFileReference;
const isPlayCanvasScriptFileReference = (file) => hasPlayCanvasExtension(file, constants_js_1.PLAYCANVAS_PROJECT_SCRIPT_EXTENSIONS) && hasPlayCanvasMime(file, constants_js_1.PLAYCANVAS_PROJECT_SCRIPT_MIME_TYPES);
exports.isPlayCanvasScriptFileReference = isPlayCanvasScriptFileReference;
const isPlayCanvasImageFileReference = (file) => hasPlayCanvasExtensionMimePair(file, imageExtensionMimePairs);
exports.isPlayCanvasImageFileReference = isPlayCanvasImageFileReference;
const isPlayCanvasScenePayloadFileReference = (file) => lowerPlayCanvasPath(file.path).includes(constants_js_1.PLAYCANVAS_PROJECT_SCENE_PATH_SEGMENT) && (0, exports.isPlayCanvasJsonFileReference)(file);
exports.isPlayCanvasScenePayloadFileReference = isPlayCanvasScenePayloadFileReference;
const isPlayCanvasAssetFileReference = (file) => lowerPlayCanvasPath(file.path).includes(constants_js_1.PLAYCANVAS_PROJECT_ASSET_PATH_SEGMENT);
exports.isPlayCanvasAssetFileReference = isPlayCanvasAssetFileReference;
const isPlayCanvasGeneratedArtifactFileReference = (file) => lowerPlayCanvasPath(file.path).includes(constants_js_1.PLAYCANVAS_PROJECT_GENERATED_PATH_SEGMENT) && (0, exports.isPlayCanvasScriptFileReference)(file);
exports.isPlayCanvasGeneratedArtifactFileReference = isPlayCanvasGeneratedArtifactFileReference;
const isPlayCanvasSourceFileReference = (file) => lowerPlayCanvasPath(file.path).includes(constants_js_1.PLAYCANVAS_PROJECT_SOURCEFILES_PATH_SEGMENT) && (0, exports.isPlayCanvasScriptFileReference)(file);
exports.isPlayCanvasSourceFileReference = isPlayCanvasSourceFileReference;
const sha256Schema = zod_1.z.string().regex(/^[a-f0-9]{64}$/i);
const strictBase64Schema = zod_1.z
    .string()
    .min(1)
    .max(constants_js_1.PLAYCANVAS_PROJECT_FILE_BASE64_MAX_CHARS)
    .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/);
const playCanvasMimeSchema = zod_1.z.enum(constants_js_1.PLAYCANVAS_PROJECT_ALLOWED_MIME_TYPES);
exports.playCanvasFileReferenceSchema = zod_1.z.object({
    provider: zod_1.z.string().min(1),
    root: zod_1.z.literal(constants_js_1.PLAYCANVAS_PROJECT_FILE_ROOT),
    path: zod_1.z.string().min(1),
    hash: sha256Schema.nullable().optional(),
    size: zod_1.z.number().int().nonnegative().max(constants_js_1.PLAYCANVAS_PROJECT_FILE_MAX_BYTES).nullable().optional(),
    mime: playCanvasMimeSchema.nullable().optional(),
    storageClass: zod_1.z.string().min(1).nullable().optional(),
    status: zod_1.z.enum(constants_js_1.PLAYCANVAS_FILE_RECOVERY_STATUSES).optional(),
    snapshotContentBase64: strictBase64Schema.nullable().optional()
});
