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

/** Intent shape accepted by the published-script host bridge. */
export type PlayCanvasHostIntent =
  | { type: 'move_to_point'; target: PlayCanvasVector3Like }
  | { type: 'move_to_object'; objectId: string }
  | { type: 'stop' }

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
  sendIntent(intent: PlayCanvasHostIntent): boolean
  pickAt(clientX: number, clientY: number, includeFlightPlane: boolean): CanvasPickResult | null
  getParticipants(): PlayCanvasParticipantSummary
}

/** Generic scene-object projection consumed by host adapters. */
export interface PlayCanvasSceneObjectConfig {
  id: string
  role?: 'mesh' | 'camera'
  position: PlayCanvasVector3Like
  scale: PlayCanvasVector3Like
  selectable?: boolean
  guard?: boolean
}

/** Product-neutral scene projection consumed by the authoritative runtime host. */
export interface PlayCanvasRuntimeSceneConfig {
  objects?: readonly PlayCanvasSceneObjectConfig[]
  controlledObjectId?: string
  targetObjectId?: string
  cruiseSpeed?: number
  intentDistance?: number
}

/** Product adapter seam for converting verified manifest metadata into a host scene projection. */
export interface PlayCanvasRuntimeSceneResolver {
  resolveRuntimeSceneConfig(metadata: unknown): PlayCanvasRuntimeSceneConfig | undefined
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
