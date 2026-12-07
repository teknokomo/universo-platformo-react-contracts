import { z } from 'zod'
import { createSafeRuntimeJsonInputSchema, RUNTIME_COMMAND_JSON_LIMITS, type RuntimeSerializableValue } from './serializable.js'

export const RUNTIME_COMMAND_CONTRACT_VERSION = 1 as const
export const RUNTIME_COMMAND_SCOPES = ['runtime', 'session'] as const

const UUID_V7_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u
const COMMAND_NAME_PATTERN = /^(?:[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*)$(?![\s\S])/u
const SUPPORTED_COMMAND_LIST_LIMIT = 64

export type RuntimeCommandScope = (typeof RUNTIME_COMMAND_SCOPES)[number]

export interface RuntimeCommandEnvelope<TCommandName extends string = string> {
  readonly contractVersion: typeof RUNTIME_COMMAND_CONTRACT_VERSION
  readonly operationId: string
  readonly scope: RuntimeCommandScope
  readonly commandName: TCommandName
  readonly payload: { readonly [key: string]: RuntimeSerializableValue }
}

/**
 * Server supplied context, created only after the host authenticates and authorizes a request.
 * It is deliberately not part of the browser envelope or accepted by its parser.
 */
export interface AuthorizedRuntimeCommandContext {
  readonly actorId: string
  readonly workspaceId: string
  readonly applicationId: string
  readonly runtimeId: string
  readonly role: string | null
  readonly permissions: readonly string[]
  readonly canControl: boolean
  readonly productRevision: string
}

export type RuntimeCommandErrorCode = 'invalid-command' | 'invalid-scope' | 'unauthorized' | 'conflict' | 'not-found' | 'failed'

export type RuntimeCommandResult =
  | {
      readonly contractVersion: typeof RUNTIME_COMMAND_CONTRACT_VERSION
      readonly operationId: string
      readonly status: 'accepted' | 'completed'
      readonly result?: RuntimeSerializableValue
    }
  | {
      readonly contractVersion: typeof RUNTIME_COMMAND_CONTRACT_VERSION
      readonly operationId: string
      readonly status: 'rejected'
      readonly error: { readonly code: RuntimeCommandErrorCode }
    }

export function createRuntimeCommandEnvelopeSchema<const TCommandNames extends readonly [string, ...string[]]>(
  supportedCommandNames: TCommandNames
): z.ZodType<RuntimeCommandEnvelope<TCommandNames[number]>> {
  const allowedNames = validateCommandNames(supportedCommandNames)
  const commandEnvelopeSchema = z
    .object({
      contractVersion: z.literal(RUNTIME_COMMAND_CONTRACT_VERSION),
      operationId: z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
      scope: z.enum(RUNTIME_COMMAND_SCOPES),
      commandName: z
        .string()
        .min(1)
        .max(80)
        .refine((name) => allowedNames.has(name), 'Unsupported runtime command name'),
      payload: z.record(z.string().max(128), z.unknown())
    })
    .strict()

  return createSafeRuntimeJsonInputSchema(RUNTIME_COMMAND_JSON_LIMITS)
    .pipe(commandEnvelopeSchema)
    .transform((value) => value as RuntimeCommandEnvelope<TCommandNames[number]>)
}

export function parseRuntimeCommandEnvelope<const TCommandNames extends readonly [string, ...string[]]>(
  input: unknown,
  supportedCommandNames: TCommandNames
): RuntimeCommandEnvelope<TCommandNames[number]> {
  return createRuntimeCommandEnvelopeSchema(supportedCommandNames).parse(input)
}

const commandErrorSchema = z
  .object({
    code: z.enum(['invalid-command', 'invalid-scope', 'unauthorized', 'conflict', 'not-found', 'failed'])
  })
  .strict()

const runtimeCommandResultObjectSchema = z.discriminatedUnion('status', [
  z
    .object({
      contractVersion: z.literal(RUNTIME_COMMAND_CONTRACT_VERSION),
      operationId: z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
      status: z.literal('accepted'),
      result: z.unknown().optional()
    })
    .strict(),
  z
    .object({
      contractVersion: z.literal(RUNTIME_COMMAND_CONTRACT_VERSION),
      operationId: z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
      status: z.literal('completed'),
      result: z.unknown().optional()
    })
    .strict(),
  z
    .object({
      contractVersion: z.literal(RUNTIME_COMMAND_CONTRACT_VERSION),
      operationId: z.string().regex(UUID_V7_PATTERN, 'Expected a canonical UUID v7 operation ID'),
      status: z.literal('rejected'),
      error: commandErrorSchema
    })
    .strict()
])

export const runtimeCommandResultSchema = createSafeRuntimeJsonInputSchema(RUNTIME_COMMAND_JSON_LIMITS)
  .pipe(runtimeCommandResultObjectSchema)
  .transform((value) => value as RuntimeCommandResult)

export function parseRuntimeCommandResult(input: unknown): RuntimeCommandResult {
  return runtimeCommandResultSchema.parse(input)
}

function validateCommandNames(commandNames: readonly string[]): ReadonlySet<string> {
  if (!Array.isArray(commandNames) || Object.getPrototypeOf(commandNames) !== Array.prototype) {
    throw new TypeError('Supported runtime command names must be a plain array')
  }
  if (commandNames.length === 0 || commandNames.length > SUPPORTED_COMMAND_LIST_LIMIT) {
    throw new TypeError(`Supported runtime command names must contain 1 to ${SUPPORTED_COMMAND_LIST_LIMIT} names`)
  }

  const names = new Set<string>()
  for (const name of commandNames) {
    if (typeof name !== 'string' || name.length > 80 || !COMMAND_NAME_PATTERN.test(name)) {
      throw new TypeError('Supported runtime command names must use the canonical lowercase name format')
    }
    if (names.has(name)) throw new TypeError('Supported runtime command names must be unique')
    names.add(name)
  }
  return names
}
