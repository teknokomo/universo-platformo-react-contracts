import { z } from 'zod'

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

/** Product-owned room rules invoked by the neutral authoritative host. */
export interface PlayCanvasRuntimeRoomPolicy {
  policyVersion: 1
  onCreate(): void
  onJoin(client: PlayCanvasRuntimeRoomClient): boolean | Promise<boolean>
  onDrop(client: PlayCanvasRuntimeRoomClient): void | Promise<void>
  onReconnect(client: PlayCanvasRuntimeRoomClient): boolean | Promise<boolean>
  onLeave(client: PlayCanvasRuntimeRoomClient, consented: boolean): void | Promise<void>
  onMessage(client: PlayCanvasRuntimeRoomClient, messageType: string, payload: unknown): void | Promise<void>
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
export const PLAYCANVAS_HOST_CONTRACT_VERSION = 2 as const

/** Current version of the neutral browser adapter descriptor and lifecycle ABI. */
export const BROWSER_ADAPTER_ABI_VERSION = 1 as const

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
