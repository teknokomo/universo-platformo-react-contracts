export declare const MODULE_ATTACHMENT_KINDS: readonly ["metahub", "object", "hub", "set", "enumeration", "page", "ledger", "component", "general"];
export type KnownModuleAttachmentKind = (typeof MODULE_ATTACHMENT_KINDS)[number];
export type ModuleAttachmentKind = KnownModuleAttachmentKind | (string & {});
export declare const MODULE_ROLES: readonly ["module", "lifecycle", "widget", "library"];
export type ModuleRole = (typeof MODULE_ROLES)[number];
export declare const MODULE_SOURCE_KINDS: readonly ["embedded", "external", "visual"];
export type ModuleSourceKind = (typeof MODULE_SOURCE_KINDS)[number];
export declare const MODULE_CAPABILITIES: readonly ["records.read", "records.write", "metadata.read", "rpc.client", "lifecycle", "posting", "ledger.read", "ledger.write"];
export type ModuleCapability = (typeof MODULE_CAPABILITIES)[number];
export declare const MODULE_METHOD_TARGETS: readonly ["server", "client", "server_and_client"];
export type ModuleMethodTarget = (typeof MODULE_METHOD_TARGETS)[number];
export declare const MODULE_LIFECYCLE_EVENTS: readonly ["beforeCreate", "afterCreate", "beforeUpdate", "afterUpdate", "beforeDelete", "afterDelete", "beforeCopy", "afterCopy", "beforePost", "afterPost", "beforeUnpost", "afterUnpost", "beforeVoid", "afterVoid"];
export type ModuleLifecycleEvent = (typeof MODULE_LIFECYCLE_EVENTS)[number];
export type ModuleEventName = ModuleLifecycleEvent | (string & {});
export declare const DEFAULT_MODULE_SDK_API_VERSION = "0.1.0";
export declare const SUPPORTED_MODULE_SDK_API_VERSIONS: readonly ["0.1.0"];
export type SupportedModuleSdkApiVersion = (typeof SUPPORTED_MODULE_SDK_API_VERSIONS)[number];
export declare const METAHUB_PACKAGE_RUNTIME_TARGETS: readonly ["server", "client"];
export type MetahubPackageRuntimeTarget = (typeof METAHUB_PACKAGE_RUNTIME_TARGETS)[number];
export interface ModuleMethodManifest {
    name: string;
    target: ModuleMethodTarget;
    eventName?: string | null;
}
export interface ModulePackageImport {
    packageName: string;
    version: string;
    targets: readonly MetahubPackageRuntimeTarget[];
}
export interface ModuleManifest {
    className: string;
    sdkApiVersion: string;
    moduleRole: ModuleRole;
    sourceKind: ModuleSourceKind;
    capabilities: ModuleCapability[];
    methods: ModuleMethodManifest[];
    packageImports?: ModulePackageImport[];
    checksum?: string;
}
export interface ModuleCompilationInput {
    codename: string;
    sourceCode: string;
    diagnosticFileName?: string;
    sdkApiVersion?: string;
    moduleRole?: ModuleRole;
    sourceKind?: ModuleSourceKind;
    capabilities?: ModuleCapability[];
    sharedLibraries?: Record<string, ModuleCompilationLibraryInput>;
    allowedPackageImports?: readonly ModulePackageImport[];
}
export interface ModuleCompilationLibraryInput {
    codename: string;
    sourceCode: string;
    diagnosticFileName?: string;
}
export interface CompiledModuleArtifact {
    manifest: ModuleManifest;
    serverBundle: string;
    clientBundle: string;
    checksum: string;
}
/** Published output of a PlayCanvas script-asset compilation. */
export interface CompiledScriptAssetEsm {
    /** Self-contained browser ESM source, excluding the external PlayCanvas engine import. */
    code: string;
    /** Lowercase hexadecimal SHA-256 checksum of {@link code}. */
    checksum: string;
    /** Validated static `scriptName` values discovered in the source module. */
    scriptNames: string[];
}
/** Source and optional shared-library inputs accepted by script-asset compilation. */
export interface ScriptAssetEsmCompilationInput {
    /** JavaScript or TypeScript source for one PlayCanvas script asset. */
    sourceCode: string;
    /** Stable filename used for loader selection and diagnostics. */
    diagnosticFileName?: string;
    /** Shared libraries available through the allowlisted `@shared/` imports. */
    sharedLibraries?: Record<string, ModuleCompilationLibraryInput>;
}
