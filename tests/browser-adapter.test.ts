import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  BROWSER_ADAPTER_ABI_VERSION,
  PLAYCANVAS_HOST_CONTRACT_VERSION,
  playCanvasBrowserAdapterDescriptorSchema,
  type BrowserAdapter,
  type PlayCanvasBrowserAdapterDescriptor,
  type PlayCanvasBrowserAdapterOptions,
  type PlayCanvasBrowserProductRuntimeAdapter,
  type PlayCanvasHostAdapterContext,
  type PlayCanvasWidgetController,
  type PlayCanvasWidgetViewModel,
  type PlayCanvasRuntimeRoomCapabilities,
  type PlayCanvasRuntimeRoomClient,
  type PlayCanvasRuntimeRoomContext,
  type PlayCanvasRuntimeRoomIdentityResolver,
  type PlayCanvasRuntimeRoomPolicy,
  type PlayCanvasRuntimeRoomPolicyFactory,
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
  it('exposes the exact host-owned engine namespace through host contract v3', () => {
    const engineNamespace = { Entity: 'opaque host-owned engine value' }
    const context: PlayCanvasHostAdapterContext = {
      app: {},
      engine: engineNamespace,
      canvas: {},
      container: {}
    }

    expect(PLAYCANVAS_HOST_CONTRACT_VERSION).toBe(3)
    expectTypeOf(PLAYCANVAS_HOST_CONTRACT_VERSION).toEqualTypeOf<3>()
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

    expect(BROWSER_ADAPTER_ABI_VERSION).toBe(3)
    expectTypeOf(descriptor.adapterAbiVersion).toEqualTypeOf<3>()
    expect(descriptor.artifactHash).toMatch(/^[a-f0-9]{64}$/)
    expect(playCanvasBrowserAdapterDescriptorSchema.parse(descriptor)).toEqual(descriptor)
    expect(adapter.descriptor).toEqual(descriptor)
    expect(adapter.mount({ app: {}, engine: {}, canvas: {}, container: {} }).entities).toEqual(new Map())
  })

  it('provides typed product projections, host capabilities, and a generic widget controller', () => {
    const viewModel: PlayCanvasWidgetViewModel = {
      status: {
        id: 'ready',
        message: { key: 'runtime.ready', defaultValue: 'Ready' },
        tone: 'success'
      },
      participants: { total: 1, remote: 0 },
      participantLabel: {
        key: 'widget.participants',
        defaultValue: 'Participants',
        localized: { en: 'Crew', ru: 'Экипаж' }
      },
      showViewOnly: false,
      actions: [
        {
          id: 'open-details',
          label: { key: 'widget.openDetails', defaultValue: 'Open details' },
          icon: 'dialog',
          disabled: false,
          dialogId: 'details'
        }
      ],
      hud: { visible: true, items: [] },
      panels: [],
      dialogs: [
        {
          id: 'details',
          title: { key: 'widget.details', defaultValue: 'Details' },
          closeLabel: { key: 'widget.close', defaultValue: 'Close' },
          sections: [
            {
              id: 'summary',
              title: { key: 'widget.summary', defaultValue: 'Summary' },
              description: { key: 'widget.summaryDescription', defaultValue: 'Current values' },
              rows: [
                {
                  id: 'status',
                  label: { key: 'widget.status', defaultValue: 'Status' },
                  value: { key: 'widget.ready', defaultValue: 'Ready' },
                  tone: 'info'
                }
              ],
              progress: { value: 25, max: 100, label: { key: 'widget.progress', defaultValue: 'Progress' } },
              fields: [
                {
                  id: 'amount',
                  label: { key: 'widget.amount', defaultValue: 'Amount' },
                  value: '2',
                  type: 'number',
                  min: 0,
                  step: 0.1,
                  disabled: false,
                  error: false,
                  helperText: { key: 'widget.amountHelp', defaultValue: 'Enter an amount' }
                },
                { id: 'note', label: { key: 'widget.note', defaultValue: 'Note' }, value: '', type: 'text' }
              ],
              actions: [{ id: 'save', label: { key: 'widget.save', defaultValue: 'Save' }, disabled: false }]
            }
          ]
        }
      ],
      alerts: []
    }
    const visualLabViewModel: PlayCanvasWidgetViewModel = {
      status: viewModel.status,
      participants: viewModel.participants,
      showViewOnly: false,
      actions: [],
      hud: { visible: false, items: [] },
      panels: [],
      dialogs: [],
      alerts: []
    }
    const receivedInputs: unknown[] = []
    const controller: PlayCanvasWidgetController = {
      getSnapshot: () => viewModel,
      subscribe: () => () => undefined,
      dispatch: (input) => receivedInputs.push(input)
    }
    const options: PlayCanvasBrowserAdapterOptions = {
      apiBaseUrl: '/api/v1',
      canControlScene: false,
      moduleCodename: null,
      runtimeAccessMode: 'public',
      sceneObjects: [],
      controlledObjectId: 'scene-root',
      productConfiguration: { opaque: true },
      attachManifestScripts: false,
      realtimeEnabled: false,
      requiresRuntimeModule: false,
      widgetCapabilities: { createUuidV7: () => 'uuid-v7' }
    }
    const productAdapter: PlayCanvasBrowserProductRuntimeAdapter = {
      descriptor: {
        adapterAbiVersion: BROWSER_ADAPTER_ABI_VERSION,
        productId: 'example-product',
        productVersion: '1.2.3',
        protocolVersion: 2,
        schemaFingerprint: 'schema-fingerprint-v1'
      },
      projectRuntimeConfiguration: ({ source }) => ({
        sceneObjects: [],
        controlledObjectId: 'scene-root',
        sceneAvailable: true,
        productConfiguration: source,
        attachManifestScripts: false,
        realtimeEnabled: false,
        requiresRuntimeModule: false
      }),
      createHostAdapter: (receivedOptions) => {
        expectTypeOf(receivedOptions).toEqualTypeOf<PlayCanvasBrowserAdapterOptions>()
        expect(receivedOptions).toBe(options)
        return {
          contractVersion: PLAYCANVAS_HOST_CONTRACT_VERSION,
          mount: () => ({ entities: new Map(), widgetController: controller })
        }
      }
    }

    expect(productAdapter.projectRuntimeConfiguration({ source: 'manifest', value: {} })).toMatchObject({
      productConfiguration: 'manifest',
      attachManifestScripts: false
    })
    controller.dispatch({ type: 'activate', actionId: 'open-details' })
    controller.dispatch({ type: 'change-field', fieldId: 'amount', value: '3.5' })
    expect(receivedInputs).toEqual([
      { type: 'activate', actionId: 'open-details' },
      { type: 'change-field', fieldId: 'amount', value: '3.5' }
    ])
    expect(viewModel.participantLabel?.localized).toEqual({ en: 'Crew', ru: 'Экипаж' })
    expect(visualLabViewModel.participantLabel).toBeUndefined()
    expect(productAdapter.createHostAdapter(options).mount({ app: {}, engine: {}, canvas: {}, container: {} }).widgetController).toBe(
      controller
    )
  })

  it('keeps product manifest parsing behind a neutral runtime-scene resolver', () => {
    const scene: PlayCanvasRuntimeSceneConfig = {
      objects: [
        {
          id: 'object-1',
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

  it('exposes only the authorized participant DTO shape', () => {
    const sent: Array<{ messageType: string; payload: unknown }> = []
    const client: PlayCanvasRuntimeRoomClient = {
      sessionId: 'session-1',
      userId: 'user-1',
      displayName: 'Participant',
      canControl: true,
      send: (messageType, payload) => sent.push({ messageType, payload })
    }

    expect(Object.keys(client).sort()).toEqual(['canControl', 'displayName', 'send', 'sessionId', 'userId'])
    expectTypeOf(client.userId).toEqualTypeOf<string | null>()
    expectTypeOf(client.displayName).toEqualTypeOf<string | null>()
    client.send('product:event', { value: 1 })
    expect(sent).toEqual([{ messageType: 'product:event', payload: { value: 1 } }])
  })

  it('defines async lifecycle hooks and host-injected room capabilities', async () => {
    const client: PlayCanvasRuntimeRoomClient = {
      sessionId: 'session-2',
      userId: null,
      displayName: null,
      canControl: false,
      send: () => undefined
    }
    const states: object[] = []
    const reconnecting: string[] = []
    const schemaDefinitions: Array<{ type: unknown; fields: Record<string, unknown> }> = []
    let uuidCounter = 0
    const capabilities: PlayCanvasRuntimeRoomCapabilities = {
      createUuidV7: () => `00000000-0000-7000-8000-${String(++uuidCounter).padStart(12, '0')}`,
      now: () => 1234,
      schema: {
        SchemaBase: class {},
        MapSchemaBase: class {},
        defineTypes: (type, fields) => schemaDefinitions.push({ type, fields })
      },
      setState: (state) => states.push(state),
      allowReconnection: async (participant, seconds) => {
        reconnecting.push(`${participant.sessionId}:${seconds}`)
      },
      broadcast: () => undefined
    }
    const context: PlayCanvasRuntimeRoomContext = {
      applicationId: 'application-1',
      scopeId: 'scope-1',
      accessMode: 'member',
      publicationId: null,
      workspaceId: 'workspace-1',
      roomConfigHash: null,
      productId: 'example-product',
      productVersion: '1.2.3',
      protocolVersion: 2,
      schemaFingerprint: 'schema-fingerprint-v1',
      scene: {},
      productConfiguration: { opaque: true }
    }
    const policy: PlayCanvasRuntimeRoomPolicy = {
      policyVersion: 1,
      onCreate: () => undefined,
      onJoin: async () => true,
      onDrop: async () => undefined,
      onReconnect: async () => true,
      onLeave: async () => undefined,
      onMessage: async () => undefined,
      onTick: () => undefined,
      onDispose: () => undefined,
      resolveParticipantContext: () => null
    }
    const factory: PlayCanvasRuntimeRoomPolicyFactory = (receivedContext, receivedCapabilities) => {
      expect(receivedContext).toBe(context)
      expect(receivedCapabilities).toBe(capabilities)
      return policy
    }

    const createdPolicy = factory(context, capabilities)
    expect(createdPolicy.policyVersion).toBe(1)
    expect(await createdPolicy.onJoin(client)).toBe(true)
    await createdPolicy.onDrop(client)
    expect(await createdPolicy.onReconnect(client)).toBe(true)
    await createdPolicy.onLeave(client, true)
    capabilities.setState({ phase: 'ready' })
    await capabilities.allowReconnection(client, 30)

    expect(capabilities.createUuidV7()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(capabilities.now()).toBe(1234)
    expect(states).toEqual([{ phase: 'ready' }])
    expect(reconnecting).toEqual(['session-2:30'])
    expect(capabilities.schema.SchemaBase).toBeInstanceOf(Function)
    capabilities.schema.defineTypes('opaque-schema-class', { opaqueField: 'string' })
    expect(schemaDefinitions).toEqual([{ type: 'opaque-schema-class', fields: { opaqueField: 'string' } }])
    expectTypeOf(policy.onJoin).returns.toEqualTypeOf<boolean | Promise<boolean>>()
    expectTypeOf(policy.onDrop).returns.toEqualTypeOf<void | Promise<void>>()
  })

  it('passes arbitrary product messages and participant context through opaquely', async () => {
    const client: PlayCanvasRuntimeRoomClient = {
      sessionId: 'session-3',
      userId: 'user-3',
      displayName: 'Participant',
      canControl: true,
      send: () => undefined
    }
    const received: Array<{ messageType: string; payload: unknown }> = []
    const participantContext = { opaque: ['product-owned', { value: 7 }] }
    const policy: PlayCanvasRuntimeRoomPolicy = {
      policyVersion: 1,
      onCreate: () => undefined,
      onJoin: () => true,
      onDrop: () => undefined,
      onReconnect: () => true,
      onLeave: () => undefined,
      onMessage: async (_participant, messageType, payload) => {
        received.push({ messageType, payload })
      },
      onTick: () => undefined,
      onDispose: () => undefined,
      resolveParticipantContext: (userId) => (userId === 'user-3' ? participantContext : null)
    }
    const productMessageType = 'vendor:any-arbitrary-message/v7'
    const payload = { nested: ['opaque', 42] }

    await policy.onMessage(client, productMessageType, payload)

    expect(received).toEqual([{ messageType: productMessageType, payload }])
    expect(policy.resolveParticipantContext('user-3')).toEqual(participantContext)
    expect(policy.resolveParticipantContext('unknown-user')).toBeNull()
    expect(JSON.parse(JSON.stringify(participantContext))).toEqual(participantContext)
    expectTypeOf(policy.resolveParticipantContext).parameter(0).toEqualTypeOf<string>()
    expectTypeOf(policy.resolveParticipantContext).returns.toEqualTypeOf<unknown | null>()
  })

  it('projects opaque product configuration into stable room identity data', () => {
    const productConfiguration: unknown = { productOwnedKey: 'private-to-product' }
    const roomIdentityConfiguration = { stableRoomKey: 'room-42' }
    const resolver: PlayCanvasRuntimeRoomIdentityResolver = {
      resolveRoomIdentityConfiguration: (configuration) => {
        expect(configuration).toBe(productConfiguration)
        return roomIdentityConfiguration
      }
    }

    expect(resolver.resolveRoomIdentityConfiguration(productConfiguration)).toEqual(roomIdentityConfiguration)
    expectTypeOf(resolver.resolveRoomIdentityConfiguration).parameter(0).toEqualTypeOf<unknown>()
    expectTypeOf(resolver.resolveRoomIdentityConfiguration).returns.toEqualTypeOf<unknown>()
  })
})
