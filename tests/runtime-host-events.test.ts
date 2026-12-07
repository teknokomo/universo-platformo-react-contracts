import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  parsePlayCanvasRuntimeHostEvent,
  PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION,
  type PlayCanvasHostBridge,
  type PlayCanvasRuntimeHostEvent,
  type PlayCanvasRuntimeRoomPolicy
} from '../src/playcanvas/host/index.js'

const operationId = '019ccefc-2f7b-7b36-82f4-85cdb1312201'

const validEvent: PlayCanvasRuntimeHostEvent = {
  contractVersion: PLAYCANVAS_RUNTIME_HOST_EVENT_CONTRACT_VERSION,
  operationId,
  eventType: 'mmoomm.ship.navigation-stop.v1',
  aggregateType: 'ship',
  aggregateId: 'ship:019ccefc-2f7b-7b36-82f4-85cdb1312202',
  occurredAt: '2026-12-05T12:00:00.000Z',
  payload: {}
}

describe('PlayCanvas runtime host events', () => {
  it('parses a bounded, versioned UUID v7 envelope', () => {
    expect(parsePlayCanvasRuntimeHostEvent(validEvent)).toEqual(validEvent)
  })

  it('rejects malformed fields, non-UTC timestamps, credentials, and oversized payloads', () => {
    expect(() => parsePlayCanvasRuntimeHostEvent({ ...validEvent, operationId: '018f47c1-5d9b-4a31-8b48-123456789abc' })).toThrow()
    expect(() => parsePlayCanvasRuntimeHostEvent({ ...validEvent, eventType: 'MMOOMM.SHIP.STOP' })).toThrow()
    expect(() => parsePlayCanvasRuntimeHostEvent({ ...validEvent, occurredAt: '2026-12-05T12:00:00+00:00' })).toThrow()
    expect(() => parsePlayCanvasRuntimeHostEvent({ ...validEvent, actorId: 'user-1' })).toThrow()
    expect(() => parsePlayCanvasRuntimeHostEvent({ ...validEvent, payload: { token: 'x'.repeat(17 * 1024) } })).toThrow()
  })

  it('keeps the server hook optional and outside browser message APIs', () => {
    type BrowserBridgeHasHostHook = 'onHostEvent' extends keyof PlayCanvasHostBridge ? true : false
    const browserBridgeHasHostHook: BrowserBridgeHasHostHook = false
    const serverHook: PlayCanvasRuntimeRoomPolicy['onHostEvent'] = async (_event) => undefined

    expect(browserBridgeHasHostHook).toBe(false)
    expectTypeOf<PlayCanvasRuntimeRoomPolicy['onHostEvent']>().toEqualTypeOf<
      ((event: PlayCanvasRuntimeHostEvent) => void | Promise<void>) | undefined
    >()
    expect(serverHook).toBeTypeOf('function')
  })
})
