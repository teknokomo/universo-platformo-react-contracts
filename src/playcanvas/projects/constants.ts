export const PLAYCANVAS_PROJECT_SCHEMA_VERSION = '1' as const
export const PLAYCANVAS_RUNTIME_MANIFEST_SCHEMA_VERSION = '1' as const
export const PLAYCANVAS_PROJECT_SNAPSHOT_SCHEMA_VERSION = 1 as const
export const PLAYCANVAS_EDITOR_PACKAGE_NAME = '@universo-react/playcanvas-editor-frontend' as const
export const PLAYCANVAS_PROJECT_FILE_ROOT = 'playcanvas-projects' as const
export const PLAYCANVAS_PROJECT_FILE_MAX_BYTES = 5 * 1024 * 1024
export const PLAYCANVAS_PROJECT_FILE_BASE64_MAX_CHARS = Math.ceil((PLAYCANVAS_PROJECT_FILE_MAX_BYTES * 4) / 3) + 4

export const PLAYCANVAS_PROJECT_JSON_MAX_DEPTH = 24
export const PLAYCANVAS_PROJECT_JSON_MAX_NODES = 20_000
export const PLAYCANVAS_PROJECT_JSON_MAX_STRING_LENGTH = 4096
export const PLAYCANVAS_PROJECT_JSON_MAX_ARRAY_LENGTH = 5000
export const PLAYCANVAS_PROJECT_JSON_MAX_OBJECT_KEYS = 160
export const PLAYCANVAS_PROJECT_METADATA_MAX_BYTES = 512 * 1024
export const PLAYCANVAS_PROJECT_SETTINGS_MAX_BYTES = 512 * 1024
export const PLAYCANVAS_PROJECT_PAYLOAD_MAX_BYTES = PLAYCANVAS_PROJECT_FILE_MAX_BYTES
export const PLAYCANVAS_PROJECT_PARSED_ATTRIBUTES_MAX_BYTES = 512 * 1024
export const PLAYCANVAS_ASSET_LIFECYCLE_METADATA_KEYS = ['editorDocumentId', 'editorDocumentKey'] as const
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
] as const
export const PLAYCANVAS_PROJECT_JSON_MIME_TYPES = ['application/json'] as const
export const PLAYCANVAS_PROJECT_SCRIPT_MIME_TYPES = ['text/javascript', 'application/javascript'] as const
export const PLAYCANVAS_PROJECT_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const
export const PLAYCANVAS_PROJECT_STYLE_MIME_TYPES = ['text/css'] as const
export const PLAYCANVAS_PROJECT_HTML_MIME_TYPES = ['text/html'] as const
export const PLAYCANVAS_PROJECT_TEXT_MIME_TYPES = ['text/plain'] as const
export const PLAYCANVAS_PROJECT_JSON_EXTENSIONS = ['.json'] as const
export const PLAYCANVAS_PROJECT_SCRIPT_EXTENSIONS = ['.js', '.mjs'] as const
export const PLAYCANVAS_PROJECT_IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'] as const
export const PLAYCANVAS_PROJECT_STYLE_EXTENSIONS = ['.css'] as const
export const PLAYCANVAS_PROJECT_HTML_EXTENSIONS = ['.html'] as const
export const PLAYCANVAS_PROJECT_TEXT_EXTENSIONS = ['.txt', '.shader', '.glsl'] as const
export const PLAYCANVAS_PROJECT_SCENE_PATH_SEGMENT = '/scenes/' as const
export const PLAYCANVAS_PROJECT_ASSET_PATH_SEGMENT = '/assets/' as const
export const PLAYCANVAS_PROJECT_GENERATED_PATH_SEGMENT = '/generated/' as const
export const PLAYCANVAS_PROJECT_SOURCEFILES_PATH_SEGMENT = '/sourcefiles/' as const

export const PLAYCANVAS_PROJECT_COMPATIBILITY_STATUSES = ['compatible', 'needsMigration', 'unsupported', 'blocked'] as const
export type PlayCanvasProjectCompatibilityStatus = (typeof PLAYCANVAS_PROJECT_COMPATIBILITY_STATUSES)[number]

export const PLAYCANVAS_FILE_RECOVERY_STATUSES = [
  'ready',
  'missing',
  'checksumMismatch',
  'unsupportedType',
  'deferredProvider',
  'regenerable',
  'publishBlocking'
] as const
export type PlayCanvasFileRecoveryStatus = (typeof PLAYCANVAS_FILE_RECOVERY_STATUSES)[number]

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
] as const
export type PlayCanvasAssetType = (typeof PLAYCANVAS_ASSET_TYPES)[number]

export const PLAYCANVAS_SCRIPT_KINDS = ['esm', 'classic'] as const
export type PlayCanvasScriptKind = (typeof PLAYCANVAS_SCRIPT_KINDS)[number]
