import { z } from 'zod'
import { createSafeRuntimeJsonInputSchema, RUNTIME_COMMAND_JSON_LIMITS, type RuntimeSerializableValue } from '../../runtime/serializable.js'

/** Neutral three-dimensional value exchanged across the PlayCanvas host boundary. */
export interface PlayCanvasVector3Like {
  x: number
  y: number
  z: number
}

/** Result returned by the host canvas picker. */
export interface CanvasPickResult {
  point: PlayCanvasVector3Like
  objectId?: string
}

/** Read-only participant summary exposed to published scripts. */
export interface PlayCanvasParticipantSummary {
  total: number
  remote: number
}

/** A single validated movement command accepted by the platform-owned PlayCanvas host. */
export type PlayCanvasHostIntent =
  | Readonly<{ type: 'stop' }>
  | Readonly<{ type: 'move_to_object'; objectId: string }>
  | Readonly<{ type: 'move_to_point'; target: PlayCanvasVector3Like }>

export type PlayCanvasWidgetTextValue = string | number | PlayCanvasWidgetText

/** A host-localized message supplied by a product widget controller. */
export interface PlayCanvasWidgetText {
  key: string
  defaultValue: string
  localized?: Readonly<Record<string, string>>
  values?: Readonly<Record<string, PlayCanvasWidgetTextValue>>
}

export type PlayCanvasWidgetTone = 'default' | 'error' | 'info' | 'success' | 'warning'

/** Generic toolbar action presentation; behavior remains with the product controller. */
export interface PlayCanvasWidgetActionModel {
  id: string
  label: PlayCanvasWidgetText
  icon: 'dialog' | 'action' | 'navigate' | 'stop' | 'reset-view' | 'zoom-in' | 'zoom-out' | 'rotate-left' | 'rotate-right'
  disabled: boolean
  shortcut?: string
  dialogId?: string
}

/** Generic HUD item rendered by the host using its existing MUI primitives. */
export interface PlayCanvasWidgetHudItem {
  id: string
  message: PlayCanvasWidgetText
  tone?: PlayCanvasWidgetTone
}

export interface PlayCanvasWidgetChoice {
  value: string
  label: PlayCanvasWidgetText
  detail?: PlayCanvasWidgetText
  pressed: boolean
}

/** A product-provided choice list, presented by the host as a generic panel. */
export interface PlayCanvasWidgetChoicePanel {
  id: string
  label: PlayCanvasWidgetText
  selectedSummary?: PlayCanvasWidgetText
  choices: readonly PlayCanvasWidgetChoice[]
}

export interface PlayCanvasWidgetDialogAction {
  id: string
  label: PlayCanvasWidgetText
  disabled?: boolean
}

export interface PlayCanvasWidgetDialogRow {
  id: string
  label: PlayCanvasWidgetText
  value: PlayCanvasWidgetText
  tone?: PlayCanvasWidgetTone
}

export interface PlayCanvasWidgetDialogProgress {
  value: number
  max: number
  label: PlayCanvasWidgetText
}

export interface PlayCanvasWidgetDialogField {
  id: string
  label: PlayCanvasWidgetText
  value: string
  type: 'number' | 'text'
  min?: number
  step?: number
  disabled?: boolean
  error?: boolean
  helperText?: PlayCanvasWidgetText
}

export interface PlayCanvasWidgetDialogSection {
  id: string
  title?: PlayCanvasWidgetText
  description?: PlayCanvasWidgetText
  rows?: readonly PlayCanvasWidgetDialogRow[]
  progress?: PlayCanvasWidgetDialogProgress
  fields?: readonly PlayCanvasWidgetDialogField[]
  actions?: readonly PlayCanvasWidgetDialogAction[]
}

export interface PlayCanvasWidgetDialogModel {
  id: string
  title: PlayCanvasWidgetText
  closeLabel?: PlayCanvasWidgetText
  sections: readonly PlayCanvasWidgetDialogSection[]
}

export interface PlayCanvasWidgetAlertModel {
  id: string
  tone: Exclude<PlayCanvasWidgetTone, 'default'>
  message: PlayCanvasWidgetText
  dismissible: boolean
  action?: Pick<PlayCanvasWidgetActionModel, 'id' | 'label'>
}

export interface PlayCanvasWidgetStatusModel {
  id: string
  message: PlayCanvasWidgetText
  tone: PlayCanvasWidgetTone
  testId?: string
}

/** Immutable product state consumed by the platform widget shell. */
export interface PlayCanvasWidgetViewModel {
  status: PlayCanvasWidgetStatusModel
  participants: PlayCanvasParticipantSummary
  participantLabel?: PlayCanvasWidgetText
  showViewOnly: boolean
  actions: readonly PlayCanvasWidgetActionModel[]
  hud: {
    visible: boolean
    items: readonly PlayCanvasWidgetHudItem[]
  }
  panels: readonly PlayCanvasWidgetChoicePanel[]
  dialogs: readonly PlayCanvasWidgetDialogModel[]
  alerts: readonly PlayCanvasWidgetAlertModel[]
}

/** Generic input events forwarded by the host; product behavior is selected by the controller. */
export type PlayCanvasWidgetControllerInput =
  | { type: 'activate'; actionId: string }
  | { type: 'select'; panelId: string; value: string }
  | { type: 'change-field'; fieldId: string; value: string }
  | { type: 'canvas'; gesture: 'click' | 'double-click' | 'hover'; clientX: number; clientY: number }
  | { type: 'keyboard'; key: string }
  | { type: 'camera-drag'; deltaX: number; deltaY: number }
  | { type: 'dismiss-alert'; alertId: string }

/** External-store controller implemented by a versioned product adapter. */
export interface PlayCanvasWidgetController {
  getSnapshot(): PlayCanvasWidgetViewModel
  subscribe(listener: () => void): () => void
  dispatch(input: PlayCanvasWidgetControllerInput): void
}

export type PlayCanvasWidgetQueryKeyPart = string | number | boolean | null

/** Authenticated runtime API request. The platform binds it to the current application origin. */
export interface PlayCanvasWidgetApiRequest {
  method: 'GET' | 'POST'
  path: string
  query?: Readonly<Record<string, string | number | boolean>>
  body?: unknown
  idempotencyKey?: string
}

/** Narrow authenticated data and cache capabilities available to product controllers. */
export interface PlayCanvasWidgetDataClient {
  request(request: PlayCanvasWidgetApiRequest, signal?: AbortSignal): Promise<unknown>
  invalidateQueryFamily(key: readonly PlayCanvasWidgetQueryKeyPart[]): Promise<void>
}

export interface PlayCanvasWidgetHostCapabilities {
  /** Omitted for anonymous/public runtimes. */
  data?: PlayCanvasWidgetDataClient
  createUuidV7(): string
}

export type PlayCanvasWidgetRealtimeStatus =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'restored'
  | 'disconnected'
  | 'failed_reconnect'
  | 'unavailable'
  | 'unauthorized'
  | 'room_full'
  | 'version_mismatch'

/**
 * Narrow bridge exposed by the runtime widget to a published PlayCanvas
 * script. The room, sequence allocation and DOM input remain widget-owned.
 */
export interface PlayCanvasHostBridge {
  /** Sends an opaque product-owned named message through the host bridge. */
  sendMessage(messageType: string, payload?: unknown): boolean
  /** Picks at canvas coordinates, optionally including the generic world plane. */
  pickAt(clientX: number, clientY: number, includePlane: boolean): CanvasPickResult | null
  getParticipants(): PlayCanvasParticipantSummary
}

/** Generic scene-object projection consumed by host adapters. */
export interface PlayCanvasSceneObjectConfig {
  id: string
  role?: 'mesh' | 'camera'
  position: PlayCanvasVector3Like
  scale: PlayCanvasVector3Like
  selectable?: boolean
}

/** Product-neutral scene projection consumed by the authoritative runtime host. */
export interface PlayCanvasRuntimeSceneConfig {
  objects?: readonly PlayCanvasSceneObjectConfig[]
}

/** Runtime projection returned by the trusted product adapter for opaque product input. */
export interface PlayCanvasBrowserRuntimeProjection {
  sceneObjects: readonly PlayCanvasSceneObjectConfig[]
  controlledObjectId?: string
  targetObjectId?: string
  sceneConfig?: { intentDistance?: number; cruiseSpeed?: number }
  sceneAvailable: boolean
  /** Product-owned settings stay opaque to Platformo. */
  productConfiguration: unknown
  attachManifestScripts: boolean
  realtimeEnabled: boolean
  requiresRuntimeModule?: boolean
}

export interface PlayCanvasBrowserRuntimeProjectionInput {
  source: 'manifest' | 'module'
  value: unknown
}

/** Typed host input for a browser product adapter; product data remains opaque. */
export interface PlayCanvasBrowserAdapterOptions {
  applicationId?: string
  apiBaseUrl: string
  canControlScene: boolean
  currentWorkspaceId?: string | null
  objectCollectionId?: string | null
  moduleCodename: string | null
  runtimeAccessMode: 'member' | 'public'
  widgetId?: string
  sceneObjects: readonly PlayCanvasSceneObjectConfig[]
  controlledObjectId?: string
  targetObjectId?: string
  sceneConfig?: { intentDistance?: number; cruiseSpeed?: number }
  productConfiguration: unknown
  attachManifestScripts: boolean
  realtimeEnabled: boolean
  requiresRuntimeModule: boolean
  widgetCapabilities: PlayCanvasWidgetHostCapabilities
  onRealtimeStatus?(status: PlayCanvasWidgetRealtimeStatus): void
  onParticipantSummary?(summary: PlayCanvasParticipantSummary): void
  onLocalShipAssigned?(assigned: boolean): void
}

export type PlayCanvasBrowserProductAdapterManifest = Omit<PlayCanvasBrowserAdapterDescriptor, 'artifactHash'>

/** Product runtime surface consumed by the platform host after artifact verification. */
export interface PlayCanvasBrowserProductRuntimeAdapter<CanvasSurface = object, ContainerSurface = object> {
  readonly descriptor: PlayCanvasBrowserProductAdapterManifest
  projectRuntimeConfiguration(input: PlayCanvasBrowserRuntimeProjectionInput): PlayCanvasBrowserRuntimeProjection
  createHostAdapter(options: PlayCanvasBrowserAdapterOptions): PlayCanvasHostAdapter<CanvasSurface, ContainerSurface>
}

/** Product adapter seam for converting verified manifest metadata into a host scene projection. */
export interface PlayCanvasRuntimeSceneResolver {
  resolveRuntimeSceneConfig(metadata: unknown): PlayCanvasRuntimeSceneConfig | undefined
}

/** Authorized participant DTO exposed to a runtime room policy. */
export interface PlayCanvasRuntimeRoomClient {
  sessionId: string
  userId: string | null
  displayName: string | null
  canControl: boolean
  send(messageType: string, payload?: unknown): void
}

/** Verified, product-neutral context supplied when a runtime room is created. */
export interface PlayCanvasRuntimeRoomContext {
  applicationId: string
  scopeId: string
  accessMode: 'member' | 'public'
  publicationId: string | null
  workspaceId: string | null
  roomConfigHash: string | null
  productId: string
  productVersion: string
  protocolVersion: number
  schemaFingerprint: string
  /** Product scene data is forwarded without interpretation by the host. */
  scene: unknown
  productConfiguration: unknown
}

/** Host-owned capabilities available to a runtime room policy. */
export interface PlayCanvasRuntimeRoomCapabilities {
  createUuidV7(): string
  now(): number
  schema: {
    SchemaBase: new () => object
    MapSchemaBase: new () => unknown
    defineTypes(type: unknown, fields: Record<string, unknown>): void
  }
  setState(state: object): void
  allowReconnection(client: PlayCanvasRuntimeRoomClient, seconds: number): Promise<void>
  broadcast(messageType: string, payload?: unknown, exceptSessionId?: string): void
}

export const PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION = 1 as const

/** Bounded product-neutral event delivered only by the trusted server host. */
export interface PlayCanvasRuntimeHostEvent {
  readonly contractVersion: typeof PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION
  readonly operationId: string
  readonly eventType: string
  readonly aggregateType: string
  readonly aggregateId: string
  readonly occurredAt: string
  readonly payload: Readonly<Record<string, RuntimeSerializableValue>>
}

const HOST_EVENT_UUID_V7_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u
const HOST_EVENT_NAME_PATTERN = /^(?:[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*)$(?![\s\S])/u

/** Validates the strict envelope and canonical bounded JSON before a host callback runs. */
export const playCanvasRuntimeHostEventSchema = createSafeRuntimeJsonInputSchema(RUNTIME_COMMAND_JSON_LIMITS)
  .pipe(
    z
      .object({
        contractVersion: z.literal(PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION),
        operationId: z.string().regex(HOST_EVENT_UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
        eventType: z.string().max(80).regex(HOST_EVENT_NAME_PATTERN),
        aggregateType: z.string().max(80).regex(HOST_EVENT_NAME_PATTERN),
        aggregateId: z.string().min(1).max(128),
        occurredAt: z.string().max(30).datetime({ offset: false }),
        payload: z.record(z.string().max(128), z.unknown())
      })
      .strict()
  )
  .transform((value) => value as PlayCanvasRuntimeHostEvent)

export function parsePlayCanvasRuntimeHostEvent(input: unknown): PlayCanvasRuntimeHostEvent {
  return playCanvasRuntimeHostEventSchema.parse(input)
}

/** Product-owned room rules invoked by the neutral authoritative host. */
export interface PlayCanvasRuntimeRoomPolicy {
  policyVersion: 1
  onCreate(): void
  onJoin(client: PlayCanvasRuntimeRoomClient): boolean | Promise<boolean>
  onDrop(client: PlayCanvasRuntimeRoomClient): void | Promise<void>
  onReconnect(client: PlayCanvasRuntimeRoomClient): boolean | Promise<boolean>
  onLeave(client: PlayCanvasRuntimeRoomClient, consented: boolean): void | Promise<void>
  onMessage(client: PlayCanvasRuntimeRoomClient, messageType: string, payload: unknown): void | Promise<void>
  /** Server-only delivery path. This callback is never invoked by browser onMessage. */
  onHostEvent?(event: PlayCanvasRuntimeHostEvent): void | Promise<void>
  onTick(deltaMs: number): void
  onDispose(): void
  /** Returns product-owned participant context as opaque JSON-compatible data. */
  resolveParticipantContext(userId: string): unknown | null
}

/** Factory for product policy, called with verified context and host capabilities. */
export type PlayCanvasRuntimeRoomPolicyFactory = (
  context: PlayCanvasRuntimeRoomContext,
  capabilities: PlayCanvasRuntimeRoomCapabilities
) => PlayCanvasRuntimeRoomPolicy

/** Product-owned projection of opaque configuration into stable room identity data. */
export interface PlayCanvasRuntimeRoomIdentityResolver {
  resolveRoomIdentityConfiguration(productConfiguration: unknown): unknown
}

/** Entity surface required by the host to attach a published script. */
export interface PlayCanvasScriptEntity {
  script?: unknown
  addComponent(type: string): unknown
}

/** Version checked before the host allocates an engine resource for an adapter. */
export const PLAYCANVAS_HOST_CONTRACT_VERSION = 3 as const

/** Current version of the neutral browser adapter descriptor and lifecycle ABI. */
export const BROWSER_ADAPTER_ABI_VERSION = 3 as const

/** Product-neutral lifecycle seam; product policy and UI stay outside this package. */
export interface PlayCanvasHostAdapter<CanvasSurface = object, ContainerSurface = object> {
  readonly contractVersion: typeof PLAYCANVAS_HOST_CONTRACT_VERSION
  mount(context: PlayCanvasHostAdapterContext<CanvasSurface, ContainerSurface>): PlayCanvasHostAdapterMount
}

/** Compatibility metadata required to identify and verify a browser adapter artifact. */
export const playCanvasBrowserAdapterDescriptorSchema = z
  .object({
    /** ABI version implemented by this adapter. */
    adapterAbiVersion: z.literal(BROWSER_ADAPTER_ABI_VERSION),
    /** Stable, product-neutral identifier assigned by the adapter owner. */
    productId: z.string().min(1),
    /** Version of the product implementation carried by the adapter. */
    productVersion: z.string().min(1),
    /** Wire or message protocol version used by the adapter. */
    protocolVersion: z.number().int().positive(),
    /** Fingerprint identifying the data schema expected by the adapter. */
    schemaFingerprint: z.string().min(1),
    /** Lowercase, 64-character hexadecimal SHA-256 digest of the adapter artifact. */
    artifactHash: z.string().regex(/^[a-f0-9]{64}$/)
  })
  .strict()

export type PlayCanvasBrowserAdapterDescriptor = Readonly<z.infer<typeof playCanvasBrowserAdapterDescriptorSchema>>

/** Browser adapter with a versioned descriptor and the PlayCanvas host lifecycle. */
export interface BrowserAdapter<CanvasSurface = object, ContainerSurface = object>
  extends PlayCanvasHostAdapter<CanvasSurface, ContainerSurface> {
  readonly descriptor: PlayCanvasBrowserAdapterDescriptor
}

export interface PlayCanvasHostAdapterContext<CanvasSurface = object, ContainerSurface = object> {
  /** Opaque application instance supplied by the platform host. */
  app: object
  /** Exact PlayCanvas engine namespace owned and supplied by the platform host. */
  engine: object
  canvas: CanvasSurface
  container: ContainerSurface
}

export interface PlayCanvasHostAdapterMount {
  entities: Map<string, PlayCanvasScriptEntity>
  hostBridge?: PlayCanvasHostBridge
  widgetController?: PlayCanvasWidgetController
  /** Completes product-specific asynchronous readiness, such as a room join. */
  ready?: Promise<void>
  onResize?(size: { width: number; height: number }): void
  onCameraControl?(detail: string): void
  onCameraDrag?(deltaX: number, deltaY: number): void
  onWheelZoom?(direction: 'in' | 'out'): void
  onUpdate?(deltaSeconds: number): void
  onStarted?(): void
  dispose?(): void
}
