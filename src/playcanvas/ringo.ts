import { z } from 'zod'
import { uuidV7IdentifierSchema } from '../publication/source-lock.js'

export const PLAYCANVAS_RINGO_CAPABILITY_VERSION = 2 as const
export const PLAYCANVAS_RINGO_V1_HOST_SERVICE = 'ringo.messaging.v1' as const
export const PLAYCANVAS_RINGO_HOST_SERVICE = 'ringo.messaging.v2' as const
export const PLAYCANVAS_RINGO_PROVIDER_CAPABILITY = 'messaging.conversations' as const
export const PLAYCANVAS_RINGO_BACKEND_CONTRACT_VERSION = '2' as const
export const PLAYCANVAS_RINGO_LIMITS = Object.freeze({
  maxProviders: 100,
  maxPageSize: 100,
  maxCursorLength: 512,
  maxMessageLength: 20_000,
  maxAttachmentBytes: 5 * 1024 * 1024,
  maxFileNameLength: 180,
  maxAttachmentsPerMessage: 1
})

export const PLAYCANVAS_RINGO_ATTACHMENT_MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain'] as const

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
const localizedLabelSchema = z.object({ en: z.string().trim().min(1).max(180), ru: z.string().trim().min(1).max(180) }).strict()
export const playCanvasRingoSystemEventSchema = z.discriminatedUnion('type', [
  z
    .object({
      type: z.literal('mission_completed'),
      missionName: localizedLabelSchema,
      rewardLabel: localizedLabelSchema.optional()
    })
    .strict(),
  z
    .object({
      type: z.literal('organization_member_joined'),
      organizationName: localizedLabelSchema,
      memberName: localizedLabelSchema
    })
    .strict()
])

export const playCanvasRingoAttachmentSchema = z
  .object({
    id: uuidV7IdentifierSchema,
    fileName: z.string().trim().min(1).max(PLAYCANVAS_RINGO_LIMITS.maxFileNameLength),
    mediaType: z.enum(PLAYCANVAS_RINGO_ATTACHMENT_MEDIA_TYPES),
    byteSize: z.number().int().min(1).max(PLAYCANVAS_RINGO_LIMITS.maxAttachmentBytes),
    sha256: z.string().regex(/^[a-f0-9]{64}$/u)
  })
  .strict()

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
    unreadCount: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    isSystemEventStream: z.boolean().default(false),
    createdAt: timestampSchema
  })
  .strict()

/** Sender is projected by the host so the browser artifact never receives Platformo's senderId. */
const playCanvasRingoUserMessageSchema = z
  .object({
    id: uuidV7IdentifierSchema,
    conversationId: uuidV7IdentifierSchema,
    sequence: sequenceSchema,
    messageType: z.literal('user'),
    sender: z.enum(['self', 'other']),
    content: messageContentSchema,
    createdAt: timestampSchema,
    systemEvent: z.null(),
    attachments: z.array(playCanvasRingoAttachmentSchema).max(PLAYCANVAS_RINGO_LIMITS.maxAttachmentsPerMessage)
  })
  .strict()

const playCanvasRingoSystemMessageSchema = z
  .object({
    id: uuidV7IdentifierSchema,
    conversationId: uuidV7IdentifierSchema,
    sequence: sequenceSchema,
    messageType: z.literal('system'),
    sender: z.literal('system'),
    content: z.literal(''),
    createdAt: timestampSchema,
    systemEvent: playCanvasRingoSystemEventSchema,
    attachments: z.array(playCanvasRingoAttachmentSchema).max(0)
  })
  .strict()

export const playCanvasRingoMessageSchema = z.discriminatedUnion('messageType', [
  playCanvasRingoUserMessageSchema,
  playCanvasRingoSystemMessageSchema
])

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

export const playCanvasRingoAttachmentUploadSchema = z
  .object({
    fileName: z.string().trim().min(1).max(PLAYCANVAS_RINGO_LIMITS.maxFileNameLength),
    mediaType: z.enum(PLAYCANVAS_RINGO_ATTACHMENT_MEDIA_TYPES),
    content: z
      .instanceof(Uint8Array)
      .refine(
        (value) => value.byteLength > 0 && value.byteLength <= PLAYCANVAS_RINGO_LIMITS.maxAttachmentBytes,
        'Attachment size is outside the allowed range'
      )
  })
  .strict()

export const playCanvasRingoSendMessageRequestSchema = z
  .object({
    conversationId: uuidV7IdentifierSchema,
    content: messageContentSchema,
    idempotencyKey: uuidV7IdentifierSchema,
    attachment: playCanvasRingoAttachmentUploadSchema.optional(),
    locale: localeSchema.optional()
  })
  .strict()

export const playCanvasRingoSendMessageResultSchema = z.discriminatedUnion('messageType', [
  playCanvasRingoUserMessageSchema.extend({ idempotentReplay: z.boolean() }).strict(),
  playCanvasRingoSystemMessageSchema.extend({ idempotentReplay: z.boolean() }).strict()
])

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
export type PlayCanvasRingoAttachment = z.infer<typeof playCanvasRingoAttachmentSchema>
export type PlayCanvasRingoSystemEvent = z.infer<typeof playCanvasRingoSystemEventSchema>
export type PlayCanvasRingoAttachmentUpload = z.infer<typeof playCanvasRingoAttachmentUploadSchema>
export type PlayCanvasRingoSendMessageInput = PlayCanvasRingoSendMessageRequest

/** Optional authenticated host service. Scope and credentials are supplied by the host, never by the UI artifact. */
export interface PlayCanvasRingoClient {
  listProviders(input?: PlayCanvasRingoListProvidersRequest): Promise<PlayCanvasRingoProvider[]>
  listConversations(input?: PlayCanvasRingoListConversationsRequest): Promise<PlayCanvasRingoPage<PlayCanvasRingoConversation>>
  createConversation(input: PlayCanvasRingoCreateConversationRequest): Promise<PlayCanvasRingoConversation>
  listMessages(input: PlayCanvasRingoListMessagesRequest): Promise<PlayCanvasRingoPage<PlayCanvasRingoMessage>>
  sendMessage(input: PlayCanvasRingoSendMessageInput): Promise<PlayCanvasRingoSendMessageResult>
  downloadAttachment(input: { conversationId: string; attachmentId: string }): Promise<Uint8Array>
}
