import { DEFAULT_MODULE_SDK_API_VERSION } from '../modules/compilation.js'
import type { ModuleAttachmentKind, ModuleCapability, ModuleEventName, ModuleRole, ModuleSourceKind } from '../modules/compilation.js'
import type { HttpAPI } from './apis/http.js'
import type { I18nAPI } from './apis/i18n.js'
import type { ExtensionLedgerApi } from './apis/ledgers.js'
import type { LogAPI } from './apis/log.js'
import type { ExtensionMetadataApi } from './apis/metadata.js'
import type { ExtensionRecordApi } from './apis/records.js'
import type { StateAPI } from './apis/state.js'

export const EXTENSION_SDK_API_VERSION = DEFAULT_MODULE_SDK_API_VERSION

export const EXECUTION_TARGETS = ['server', 'client', 'server_and_client'] as const
export type ExecutionTarget = (typeof EXECUTION_TARGETS)[number]

export type LifecycleEvent = ModuleEventName

export interface EventContext<TPayload = unknown> {
  eventName: LifecycleEvent
  payload?: TPayload
  applicationId?: string
  metahubId?: string
  moduleId?: string
  moduleCodename?: string
}

export interface ModuleContext {
  applicationId?: string
  metahubId?: string
  moduleId?: string
  moduleCodename?: string
  records: ExtensionRecordApi
  ledger: ExtensionLedgerApi
  metadata: ExtensionMetadataApi
  callServerMethod(methodName: string, args: unknown[]): Promise<unknown>
  emit?(eventName: ModuleEventName, payload?: unknown): Promise<unknown>
  http?: HttpAPI
  state?: StateAPI
  log?: LogAPI
  i18n?: I18nAPI
}

export type ExtensionModuleContext = ModuleContext

export interface ExtensionModuleMetadata {
  sdkApiVersion?: string
  moduleRole?: ModuleRole
  sourceKind?: ModuleSourceKind
  capabilities?: ModuleCapability[]
  attachedToKind?: ModuleAttachmentKind | null
}
