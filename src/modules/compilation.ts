export const MODULE_ATTACHMENT_KINDS = ['metahub', 'object', 'hub', 'set', 'enumeration', 'page', 'ledger', 'component', 'general'] as const
export type KnownModuleAttachmentKind = (typeof MODULE_ATTACHMENT_KINDS)[number]
export type ModuleAttachmentKind = KnownModuleAttachmentKind | (string & {})

export const MODULE_ROLES = ['module', 'lifecycle', 'widget', 'library'] as const
export type ModuleRole = (typeof MODULE_ROLES)[number]

export const MODULE_SOURCE_KINDS = ['embedded', 'external', 'visual'] as const
export type ModuleSourceKind = (typeof MODULE_SOURCE_KINDS)[number]

export const MODULE_CAPABILITIES = [
  'records.read',
  'records.write',
  'metadata.read',
  'rpc.client',
  'lifecycle',
  'posting',
  'ledger.read',
  'ledger.write'
] as const
export type ModuleCapability = (typeof MODULE_CAPABILITIES)[number]

export const MODULE_METHOD_TARGETS = ['server', 'client', 'server_and_client'] as const
export type ModuleMethodTarget = (typeof MODULE_METHOD_TARGETS)[number]

export const MODULE_LIFECYCLE_EVENTS = [
  'beforeCreate',
  'afterCreate',
  'beforeUpdate',
  'afterUpdate',
  'beforeDelete',
  'afterDelete',
  'beforeCopy',
  'afterCopy',
  'beforePost',
  'afterPost',
  'beforeUnpost',
  'afterUnpost',
  'beforeVoid',
  'afterVoid'
] as const
export type ModuleLifecycleEvent = (typeof MODULE_LIFECYCLE_EVENTS)[number]
export type ModuleEventName = ModuleLifecycleEvent | (string & {})

export const DEFAULT_MODULE_SDK_API_VERSION = '0.1.0'
export const SUPPORTED_MODULE_SDK_API_VERSIONS = [DEFAULT_MODULE_SDK_API_VERSION] as const
export type SupportedModuleSdkApiVersion = (typeof SUPPORTED_MODULE_SDK_API_VERSIONS)[number]

export const METAHUB_PACKAGE_RUNTIME_TARGETS = ['server', 'client'] as const
export type MetahubPackageRuntimeTarget = (typeof METAHUB_PACKAGE_RUNTIME_TARGETS)[number]

export interface ModuleMethodManifest {
  name: string
  target: ModuleMethodTarget
  eventName?: string | null
}

export interface ModulePackageImport {
  packageName: string
  version: string
  targets: readonly MetahubPackageRuntimeTarget[]
}

export interface ModuleManifest {
  className: string
  sdkApiVersion: string
  moduleRole: ModuleRole
  sourceKind: ModuleSourceKind
  capabilities: ModuleCapability[]
  methods: ModuleMethodManifest[]
  packageImports?: ModulePackageImport[]
  checksum?: string
}

export interface ModuleCompilationInput {
  codename: string
  sourceCode: string
  diagnosticFileName?: string
  sdkApiVersion?: string
  moduleRole?: ModuleRole
  sourceKind?: ModuleSourceKind
  capabilities?: ModuleCapability[]
  sharedLibraries?: Record<string, ModuleCompilationLibraryInput>
  allowedPackageImports?: readonly ModulePackageImport[]
}

export interface ModuleCompilationLibraryInput {
  codename: string
  sourceCode: string
  diagnosticFileName?: string
}

export interface CompiledModuleArtifact {
  manifest: ModuleManifest
  serverBundle: string
  clientBundle: string
  checksum: string
}

/** Published output of a PlayCanvas script-asset compilation. */
export interface CompiledScriptAssetEsm {
  /** Self-contained browser ESM source, excluding the external PlayCanvas engine import. */
  code: string
  /** Lowercase hexadecimal SHA-256 checksum of {@link code}. */
  checksum: string
  /** Validated static `scriptName` values discovered in the source module. */
  scriptNames: string[]
}

/** Source and optional shared-library inputs accepted by script-asset compilation. */
export interface ScriptAssetEsmCompilationInput {
  /** JavaScript or TypeScript source for one PlayCanvas script asset. */
  sourceCode: string
  /** Stable filename used for loader selection and diagnostics. */
  diagnosticFileName?: string
  /** Shared libraries available through the allowlisted `@shared/` imports. */
  sharedLibraries?: Record<string, ModuleCompilationLibraryInput>
}
