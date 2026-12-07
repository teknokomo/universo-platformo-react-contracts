import { describe, expect, expectTypeOf, it } from 'vitest'
import { parseRuntimeCommandEnvelope, parseRuntimeCommandResult, type AuthorizedRuntimeCommandContext } from '../src/index.js'

const supportedCommands = ['scene.set-mode', 'session.submit'] as const
const operationId = '018f47c1-5d9b-7a31-8b48-123456789abc'

const validEnvelope = {
  contractVersion: 1,
  operationId,
  scope: 'runtime',
  commandName: 'scene.set-mode',
  payload: { mode: 'inspection', options: { smooth: true } }
} as const

describe('neutral runtime command contracts', () => {
  it('parses a bounded command with a strict UUID v7 operation identity', () => {
    expect(parseRuntimeCommandEnvelope(validEnvelope, supportedCommands)).toEqual(validEnvelope)
  })

  it('keeps authenticated host context separate from browser input', () => {
    const context: AuthorizedRuntimeCommandContext = {
      actorId: 'actor-1',
      workspaceId: 'workspace-1',
      applicationId: 'application-1',
      runtimeId: 'runtime-1',
      role: 'operator',
      permissions: ['runtime.control'],
      canControl: true,
      productRevision: 'revision-1'
    }

    expectTypeOf(context).toEqualTypeOf<AuthorizedRuntimeCommandContext>()
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, workspaceId: context.workspaceId }, supportedCommands)).toThrow()
  })

  it.each(['actorId', 'userId', 'workspaceId', 'role', 'permissions', 'canControl', 'productRevision'])(
    'rejects browser supplied authority field %s',
    (field) => {
      const request: Record<string, unknown> = { ...validEnvelope }
      request[field] = 'forged'
      expect(() => parseRuntimeCommandEnvelope(request, supportedCommands)).toThrow()
    }
  )

  it('rejects unsupported commands, malformed scopes, malformed UUID versions and extra fields', () => {
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, commandName: 'unknown.command' }, supportedCommands)).toThrow(
      /Unsupported runtime command name/
    )
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, scope: 'workspace' }, supportedCommands)).toThrow()
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, operationId: `${operationId}\n` }, supportedCommands)).toThrow()
    expect(() =>
      parseRuntimeCommandEnvelope({ ...validEnvelope, operationId: '018f47c1-5d9b-4a31-8b48-123456789abc' }, supportedCommands)
    ).toThrow()
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, commandName: 'scene.set-mode\n' }, supportedCommands)).toThrow()
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, unexpected: true }, supportedCommands)).toThrow()
  })

  it('rejects oversized, non-finite, accessor backed and unsafe-prototype payloads', () => {
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, payload: { text: 'x'.repeat(17 * 1024) } }, supportedCommands)).toThrow()
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, payload: { value: Number.NaN } }, supportedCommands)).toThrow()

    let getterInvoked = false
    const accessorPayload = Object.defineProperty({}, 'value', {
      enumerable: true,
      get() {
        getterInvoked = true
        return 'unsafe'
      }
    })
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, payload: accessorPayload }, supportedCommands)).toThrow()
    expect(getterInvoked).toBe(false)

    const unsafePayload = Object.create({ inherited: true }) as Record<string, unknown>
    unsafePayload.value = 'unsafe'
    expect(() => parseRuntimeCommandEnvelope({ ...validEnvelope, payload: unsafePayload }, supportedCommands)).toThrow()
    expect(() =>
      parseRuntimeCommandEnvelope({ ...validEnvelope, payload: JSON.parse('{"__proto__":{"polluted":true}}') }, supportedCommands)
    ).toThrow()
  })

  it('validates bounded accepted, completed and rejected results', () => {
    expect(parseRuntimeCommandResult({ contractVersion: 1, operationId, status: 'completed', result: { changed: true } })).toEqual({
      contractVersion: 1,
      operationId,
      status: 'completed',
      result: { changed: true }
    })
    expect(parseRuntimeCommandResult({ contractVersion: 1, operationId, status: 'rejected', error: { code: 'unauthorized' } })).toEqual({
      contractVersion: 1,
      operationId,
      status: 'rejected',
      error: { code: 'unauthorized' }
    })
    expect(() => parseRuntimeCommandResult({ contractVersion: 1, operationId, status: 'rejected', error: { code: 'made-up' } })).toThrow()
    expect(() => parseRuntimeCommandResult({ contractVersion: 1, operationId: 'bad-id', status: 'accepted' })).toThrow()
  })
})
