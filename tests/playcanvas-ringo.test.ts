import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  PLAYCANVAS_RINGO_HOST_SERVICE,
  playCanvasRingoConversationPageSchema,
  playCanvasRingoCreateConversationRequestSchema,
  playCanvasRingoListConversationsRequestSchema,
  playCanvasRingoListMessagesRequestSchema,
  playCanvasRingoListProvidersRequestSchema,
  playCanvasRingoMessagePageSchema,
  playCanvasRingoProviderSchema,
  playCanvasRingoProvidersSchema,
  playCanvasRingoSendMessageRequestSchema,
  playCanvasRingoSendMessageResultSchema,
  type PlayCanvasRingoClient,
  type PlayCanvasRingoConversation,
  type PlayCanvasRingoMessage,
  type PlayCanvasRingoPage,
  type PlayCanvasRingoProvider
} from '@teknokomo/platformo-react-contracts/playcanvas/ringo'

const uuidV7 = (value: number): string => `018f12ab-1234-7abc-9abc-${value.toString(16).padStart(12, '0')}`

const provider: PlayCanvasRingoProvider = {
  id: uuidV7(1),
  providerApplicationId: uuidV7(2),
  capability: 'messaging.conversations',
  contractVersion: '1',
  providerName: 'Support'
}

const conversation: PlayCanvasRingoConversation = {
  id: uuidV7(3),
  providerApplicationId: provider.providerApplicationId,
  providerName: provider.providerName,
  workspaceName: null,
  lastSequence: '0',
  createdAt: '2026-12-06T10:00:00.000Z'
}

const message: PlayCanvasRingoMessage = {
  id: uuidV7(4),
  conversationId: conversation.id,
  sequence: '1',
  sender: 'self',
  content: 'Hello',
  createdAt: '2026-12-06T10:01:00.000Z'
}

const client: PlayCanvasRingoClient = {
  listProviders: async () => [provider],
  listConversations: async () => ({ items: [conversation], nextCursor: null }),
  createConversation: async () => conversation,
  listMessages: async () => ({ items: [message], nextCursor: null }),
  sendMessage: async () => ({ ...message, idempotentReplay: false })
}

describe('optional PlayCanvas Ringo host capability', () => {
  it('exposes bounded DTO projections from Platformo provider, conversation, and message responses', async () => {
    const conversationPage: PlayCanvasRingoPage<PlayCanvasRingoConversation> = await client.listConversations()
    const messagePage: PlayCanvasRingoPage<PlayCanvasRingoMessage> = await client.listMessages({ conversationId: conversation.id })

    expect(PLAYCANVAS_RINGO_HOST_SERVICE).toBe('ringo.messaging.v1')
    expect(playCanvasRingoProviderSchema.parse(provider)).toEqual(provider)
    expect(playCanvasRingoProvidersSchema.parse([provider])).toEqual(await client.listProviders())
    expect(playCanvasRingoConversationPageSchema.parse({ items: [conversation], nextCursor: null })).toEqual(conversationPage)
    expect(playCanvasRingoMessagePageSchema.parse({ items: [message], nextCursor: null })).toEqual(messagePage)
    expectTypeOf(client.listProviders).toBeFunction()
  })

  it('accepts backend-compatible bounded request fields and UUID v7 idempotency keys', () => {
    expect(playCanvasRingoListProvidersRequestSchema.parse({ locale: 'ru' })).toEqual({ locale: 'ru' })
    expect(playCanvasRingoListConversationsRequestSchema.parse({ cursor: '' })).toEqual({ cursor: '' })
    expect(playCanvasRingoListConversationsRequestSchema.parse({ cursor: 'rc1.cursor', limit: 50, locale: 'en' })).toEqual({
      cursor: 'rc1.cursor',
      limit: 50,
      locale: 'en'
    })
    expect(
      playCanvasRingoCreateConversationRequestSchema.parse({ providerApplicationId: provider.providerApplicationId, locale: 'en' })
    ).toEqual({
      providerApplicationId: provider.providerApplicationId,
      locale: 'en'
    })
    expect(playCanvasRingoListMessagesRequestSchema.parse({ conversationId: conversation.id, cursor: 'rm1.cursor', limit: 100 })).toEqual({
      conversationId: conversation.id,
      cursor: 'rm1.cursor',
      limit: 100
    })
    expect(
      playCanvasRingoSendMessageRequestSchema.parse({ conversationId: conversation.id, content: 'Hello', idempotencyKey: uuidV7(5) })
    ).toEqual({ conversationId: conversation.id, content: 'Hello', idempotencyKey: uuidV7(5) })
    expect(playCanvasRingoSendMessageResultSchema.parse({ ...message, idempotentReplay: true })).toEqual({
      ...message,
      idempotentReplay: true
    })
  })

  it('rejects workspace, actor, token, and sender identity fields from artifact DTOs', () => {
    expect(playCanvasRingoProviderSchema.safeParse({ ...provider, workspaceId: uuidV7(6) }).success).toBe(false)
    expect(
      playCanvasRingoConversationPageSchema.safeParse({
        items: [{ ...conversation, workspaceId: uuidV7(7), actorId: uuidV7(8) }],
        nextCursor: null
      }).success
    ).toBe(false)
    expect(playCanvasRingoMessagePageSchema.safeParse({ items: [{ ...message, senderId: uuidV7(9) }], nextCursor: null }).success).toBe(
      false
    )
    expect(
      playCanvasRingoSendMessageRequestSchema.safeParse({
        conversationId: conversation.id,
        content: 'Hello',
        idempotencyKey: 'not-a-uuid-v7',
        accessToken: 'secret'
      }).success
    ).toBe(false)
    expect(
      playCanvasRingoSendMessageRequestSchema.safeParse({ conversationId: conversation.id, content: '  ', idempotencyKey: uuidV7(5) })
        .success
    ).toBe(false)
  })
})
