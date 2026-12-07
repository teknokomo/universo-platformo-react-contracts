import { z } from 'zod'
import { uuidV7IdentifierSchema } from '../publication/source-lock.js'

export const PLAYCANVAS_RINGO_CAPABILITY_VERSION = 1 as const
export const PLAYCANVAS_RINGO_HOST_SERVICE = 'ringo.messaging.v1' as const
export const PLAYCANVAS_RINGO_PROVIDER_CAPABILITY = 'messaging.conversations' as const
export const PLAYCANVAS_RINGO_BACKEND_CONTRACT_VERSION = '1' as const
export const PLAYCANVAS_RINGO_LIMITS = Object.freeze({
  maxProviders: 100,
  maxPageSize: 100,
  maxCursorLength: 512,
  maxMessageLength: 20_000
})

const localeSchema = z.enum(['en', 'ru'])
const timestampSchema = z.string().datetime({ offset: true })
const requestCursorSchema = z
  .string()
  .max(PLAYCANVAS_RINGO_LIMITS.maxCursorLength)
  .refine(
    (value) =>
      value === value.trim() &&
      ![...value].some((character) => {
        const codePoint = character.codePointAt(0) ?? 0
        return codePoint <= 0x1f || codePoint === 0x7f
      })
  )
const nextCursorSchema = requestCursorSchema.min(1)
const pageLimitSchema = z.number().int().min(1).max(PLAYCANVAS_RINGO_LIMITS.maxPageSize)
const sequenceSchema = z
  .string()
  .regex(/^(?:0|[1-9]\d{0,18})(?![\s\S])/u)
  .refine((value) => value.length < 19 || value <= '9223372036854775807', 'Expected a signed 64-bit sequence')
const messageContentSchema = z
  .string()
  .min(1)
  .max(PLAYCANVAS_RINGO_LIMITS.maxMessageLength)
  .refine((value) => value.trim().length > 0, 'Message content must not be blank')

/** Safe provider link projection of Platformo's Ringo provider response; workspace scope stays host-owned. */
export const playCanvasRingoProviderSchema = z
  .object({
    id: uuidV7IdentifierSchema,
    providerApplicationId: uuidV7IdentifierSchema,
    capability: z.literal(PLAYCANVAS_RINGO_PROVIDER_CAPABILITY),
    contractVersion: z.literal(PLAYCANVAS_RINGO_BACKEND_CONTRACT_VERSION),
    providerName: z.string().min(1).max(512)
  })
  .strict()

/** Safe conversation projection; Platformo's workspace scope is bound by the authenticated host. */
export const playCanvasRingoConversationSchema = z
  .object({
    id: uuidV7IdentifierSchema,
    providerApplicationId: uuidV7IdentifierSchema,
    providerName: z.string().min(1).max(512),
    workspaceName: z.string().max(512).nullable(),
    lastSequence: sequenceSchema,
    createdAt: timestampSchema
  })
  .strict()

/** Sender is projected by the host so the browser artifact never receives Platformo's senderId. */
export const playCanvasRingoMessageSchema = z
  .object({
    id: uuidV7IdentifierSchema,
    conversationId: uuidV7IdentifierSchema,
    sequence: sequenceSchema,
    sender: z.enum(['self', 'other']),
    content: messageContentSchema,
    createdAt: timestampSchema
  })
  .strict()

const createPlayCanvasRingoPageSchema = <ItemSchema extends z.ZodTypeAny>(itemSchema: ItemSchema) =>
  z
    .object({
      items: z.array(itemSchema).max(PLAYCANVAS_RINGO_LIMITS.maxPageSize),
      nextCursor: nextCursorSchema.nullable()
    })
    .strict()

export const playCanvasRingoConversationPageSchema = createPlayCanvasRingoPageSchema(playCanvasRingoConversationSchema)
export const playCanvasRingoMessagePageSchema = createPlayCanvasRingoPageSchema(playCanvasRingoMessageSchema)
export const playCanvasRingoProvidersSchema = z.array(playCanvasRingoProviderSchema).max(PLAYCANVAS_RINGO_LIMITS.maxProviders)

export const playCanvasRingoListProvidersRequestSchema = z.object({ locale: localeSchema.optional() }).strict()

export const playCanvasRingoListConversationsRequestSchema = z
  .object({
    cursor: requestCursorSchema.optional(),
    limit: pageLimitSchema.optional(),
    locale: localeSchema.optional()
  })
  .strict()

export const playCanvasRingoCreateConversationRequestSchema = z
  .object({
    providerApplicationId: uuidV7IdentifierSchema,
    locale: localeSchema.optional()
  })
  .strict()

export const playCanvasRingoListMessagesRequestSchema = z
  .object({
    conversationId: uuidV7IdentifierSchema,
    cursor: requestCursorSchema.optional(),
    limit: pageLimitSchema.optional(),
    locale: localeSchema.optional()
  })
  .strict()

export const playCanvasRingoSendMessageRequestSchema = z
  .object({
    conversationId: uuidV7IdentifierSchema,
    content: messageContentSchema,
    idempotencyKey: uuidV7IdentifierSchema,
    locale: localeSchema.optional()
  })
  .strict()

export const playCanvasRingoSendMessageResultSchema = playCanvasRingoMessageSchema.extend({ idempotentReplay: z.boolean() }).strict()

export type PlayCanvasRingoProvider = z.infer<typeof playCanvasRingoProviderSchema>
export type PlayCanvasRingoConversation = z.infer<typeof playCanvasRingoConversationSchema>
export type PlayCanvasRingoMessage = z.infer<typeof playCanvasRingoMessageSchema>
export type PlayCanvasRingoPage<Item> = Readonly<{
  items: Item[]
  nextCursor: string | null
}>
export type PlayCanvasRingoListConversationsRequest = z.input<typeof playCanvasRingoListConversationsRequestSchema>
export type PlayCanvasRingoCreateConversationRequest = z.infer<typeof playCanvasRingoCreateConversationRequestSchema>
export type PlayCanvasRingoListMessagesRequest = z.input<typeof playCanvasRingoListMessagesRequestSchema>
export type PlayCanvasRingoSendMessageRequest = z.infer<typeof playCanvasRingoSendMessageRequestSchema>
export type PlayCanvasRingoSendMessageResult = z.infer<typeof playCanvasRingoSendMessageResultSchema>
export type PlayCanvasRingoListProvidersRequest = z.infer<typeof playCanvasRingoListProvidersRequestSchema>

/** Optional authenticated host service. Scope and credentials are supplied by the host, never by the UI artifact. */
export interface PlayCanvasRingoClient {
  listProviders(input?: PlayCanvasRingoListProvidersRequest): Promise<PlayCanvasRingoProvider[]>
  listConversations(input?: PlayCanvasRingoListConversationsRequest): Promise<PlayCanvasRingoPage<PlayCanvasRingoConversation>>
  createConversation(input: PlayCanvasRingoCreateConversationRequest): Promise<PlayCanvasRingoConversation>
  listMessages(input: PlayCanvasRingoListMessagesRequest): Promise<PlayCanvasRingoPage<PlayCanvasRingoMessage>>
  sendMessage(input: PlayCanvasRingoSendMessageRequest): Promise<PlayCanvasRingoSendMessageResult>
}
