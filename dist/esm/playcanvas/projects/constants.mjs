export const PLAYCANVAS_PROJECT_SCHEMA_VERSION = '1';
export const PLAYCANVAS_RUNTIME_MANIFEST_SCHEMA_VERSION = '1';
export const PLAYCANVAS_PROJECT_SNAPSHOT_SCHEMA_VERSION = 1;
export const PLAYCANVAS_EDITOR_PACKAGE_NAME = '@universo-react/playcanvas-editor-frontend';
export const PLAYCANVAS_PROJECT_FILE_ROOT = 'playcanvas-projects';
export const PLAYCANVAS_PROJECT_FILE_MAX_BYTES = 5 * 1024 * 1024;
export const PLAYCANVAS_PROJECT_FILE_BASE64_MAX_CHARS = Math.ceil((PLAYCANVAS_PROJECT_FILE_MAX_BYTES * 4) / 3) + 4;
export const PLAYCANVAS_PROJECT_JSON_MAX_DEPTH = 24;
export const PLAYCANVAS_PROJECT_JSON_MAX_NODES = 20_000;
export const PLAYCANVAS_PROJECT_JSON_MAX_STRING_LENGTH = 4096;
export const PLAYCANVAS_PROJECT_JSON_MAX_ARRAY_LENGTH = 5000;
export const PLAYCANVAS_PROJECT_JSON_MAX_OBJECT_KEYS = 160;
export const PLAYCANVAS_PROJECT_METADATA_MAX_BYTES = 512 * 1024;
export const PLAYCANVAS_PROJECT_SETTINGS_MAX_BYTES = 512 * 1024;
export const PLAYCANVAS_PROJECT_PAYLOAD_MAX_BYTES = PLAYCANVAS_PROJECT_FILE_MAX_BYTES;
export const PLAYCANVAS_PROJECT_PARSED_ATTRIBUTES_MAX_BYTES = 512 * 1024;
export const PLAYCANVAS_ASSET_LIFECYCLE_METADATA_KEYS = ['editorDocumentId', 'editorDocumentKey'];
export const PLAYCANVAS_PROJECT_ALLOWED_MIME_TYPES = [
    'application/json',
    'text/javascript',
    'application/javascript',
    'image/png',
    'image/jpeg',
    'image/webp',
    'text/css',
    'text/html',
    'text/plain'
];
export const PLAYCANVAS_PROJECT_JSON_MIME_TYPES = ['application/json'];
export const PLAYCANVAS_PROJECT_SCRIPT_MIME_TYPES = ['text/javascript', 'application/javascript'];
export const PLAYCANVAS_PROJECT_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const PLAYCANVAS_PROJECT_STYLE_MIME_TYPES = ['text/css'];
export const PLAYCANVAS_PROJECT_HTML_MIME_TYPES = ['text/html'];
export const PLAYCANVAS_PROJECT_TEXT_MIME_TYPES = ['text/plain'];
export const PLAYCANVAS_PROJECT_JSON_EXTENSIONS = ['.json'];
export const PLAYCANVAS_PROJECT_SCRIPT_EXTENSIONS = ['.js', '.mjs'];
export const PLAYCANVAS_PROJECT_IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];
export const PLAYCANVAS_PROJECT_STYLE_EXTENSIONS = ['.css'];
export const PLAYCANVAS_PROJECT_HTML_EXTENSIONS = ['.html'];
export const PLAYCANVAS_PROJECT_TEXT_EXTENSIONS = ['.txt', '.shader', '.glsl'];
export const PLAYCANVAS_PROJECT_SCENE_PATH_SEGMENT = '/scenes/';
export const PLAYCANVAS_PROJECT_ASSET_PATH_SEGMENT = '/assets/';
export const PLAYCANVAS_PROJECT_GENERATED_PATH_SEGMENT = '/generated/';
export const PLAYCANVAS_PROJECT_SOURCEFILES_PATH_SEGMENT = '/sourcefiles/';
export const PLAYCANVAS_PROJECT_COMPATIBILITY_STATUSES = ['compatible', 'needsMigration', 'unsupported', 'blocked'];
export const PLAYCANVAS_FILE_RECOVERY_STATUSES = [
    'ready',
    'missing',
    'checksumMismatch',
    'unsupportedType',
    'deferredProvider',
    'regenerable',
    'publishBlocking'
];
export const PLAYCANVAS_ASSET_TYPES = [
    'scene',
    'script',
    'generatedScript',
    'texture',
    'cubemap',
    'material',
    'model',
    'audio',
    'json',
    'text',
    'css',
    'html',
    'shader',
    'folder',
    'other'
];
export const PLAYCANVAS_SCRIPT_KINDS = ['esm', 'classic'];
