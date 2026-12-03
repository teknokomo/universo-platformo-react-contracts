import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  BROWSER_ADAPTER_ABI_VERSION,
  PLAYCANVAS_HOST_CONTRACT_VERSION,
  playCanvasBrowserAdapterDescriptorSchema,
  type BrowserAdapter,
  type PlayCanvasBrowserAdapterDescriptor,
  type PlayCanvasHostAdapterContext,
  type PlayCanvasRuntimeSceneConfig,
  type PlayCanvasRuntimeSceneResolver
} from '@teknokomo/platformo-react-contracts/playcanvas/host'

const descriptor: PlayCanvasBrowserAdapterDescriptor = {
  adapterAbiVersion: BROWSER_ADAPTER_ABI_VERSION,
  productId: 'example-product',
  productVersion: '1.2.3',
  protocolVersion: 2,
  schemaFingerprint: 'schema-fingerprint-v1',
  artifactHash: 'a'.repeat(64)
}

describe('neutral browser adapter ABI', () => {
  it('exposes the exact host-owned engine namespace through host contract v2', () => {
    const engineNamespace = { Entity: 'opaque host-owned engine value' }
    const context: PlayCanvasHostAdapterContext = {
      app: {},
      engine: engineNamespace,
      canvas: {},
      container: {}
    }

    expect(PLAYCANVAS_HOST_CONTRACT_VERSION).toBe(2)
    expectTypeOf(PLAYCANVAS_HOST_CONTRACT_VERSION).toEqualTypeOf<2>()
    expect(context.engine).toBe(engineNamespace)
  })

  it('binds product and compatibility metadata to the versioned adapter lifecycle', () => {
    const adapter: BrowserAdapter = {
      contractVersion: PLAYCANVAS_HOST_CONTRACT_VERSION,
      descriptor,
      mount: (context) => {
        expectTypeOf(context.engine).toEqualTypeOf<object>()
        return { entities: new Map() }
      }
    }

    expect(BROWSER_ADAPTER_ABI_VERSION).toBe(1)
    expectTypeOf(descriptor.adapterAbiVersion).toEqualTypeOf<1>()
    expect(descriptor.artifactHash).toMatch(/^[a-f0-9]{64}$/)
    expect(playCanvasBrowserAdapterDescriptorSchema.parse(descriptor)).toEqual(descriptor)
    expect(adapter.descriptor).toEqual(descriptor)
    expect(adapter.mount({ app: {}, engine: {}, canvas: {}, container: {} }).entities).toEqual(new Map())
  })

  it('keeps product manifest parsing behind a neutral runtime-scene resolver', () => {
    const scene: PlayCanvasRuntimeSceneConfig = {
      controlledObjectId: 'player',
      targetObjectId: 'station',
      objects: [
        {
          id: 'player',
          role: 'mesh',
          position: { x: 0, y: 0, z: 0 },
          scale: { x: 1, y: 1, z: 1 },
          selectable: true
        }
      ]
    }
    const resolver: PlayCanvasRuntimeSceneResolver = {
      resolveRuntimeSceneConfig: (metadata) => (metadata === 'trusted' ? scene : undefined)
    }

    expect(resolver.resolveRuntimeSceneConfig('trusted')).toEqual(scene)
    expect(resolver.resolveRuntimeSceneConfig({ untrusted: true })).toBeUndefined()
  })

  it('rejects unsupported ABI versions, malformed hashes, and unknown descriptor fields', () => {
    expect(playCanvasBrowserAdapterDescriptorSchema.safeParse({ ...descriptor, adapterAbiVersion: 2 }).success).toBe(false)
    expect(playCanvasBrowserAdapterDescriptorSchema.safeParse({ ...descriptor, artifactHash: 'not-a-sha256' }).success).toBe(false)
    expect(playCanvasBrowserAdapterDescriptorSchema.safeParse({ ...descriptor, unexpected: true }).success).toBe(false)
  })
})
