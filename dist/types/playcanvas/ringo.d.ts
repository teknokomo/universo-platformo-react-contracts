import { z } from 'zod';
export declare const PLAYCANVAS_RINGO_CAPABILITY_VERSION: 1;
export declare const PLAYCANVAS_RINGO_HOST_SERVICE: "ringo.messaging.v1";
export declare const PLAYCANVAS_RINGO_PROVIDER_CAPABILITY: "messaging.conversations";
export declare const PLAYCANVAS_RINGO_BACKEND_CONTRACT_VERSION: "1";
export declare const PLAYCANVAS_RINGO_LIMITS: Readonly<{
    maxProviders: 100;
    maxPageSize: 100;
    maxCursorLength: 512;
    maxMessageLength: 20000;
}>;
/** Safe provider link projection of Platformo's Ringo provider response; workspace scope stays host-owned. */
export declare const playCanvasRingoProviderSchema: z.ZodObject<{
    id: z.ZodString;
    providerApplicationId: z.ZodString;
    capability: z.ZodLiteral<"messaging.conversations">;
    contractVersion: z.ZodLiteral<"1">;
    providerName: z.ZodString;
}, z.core.$strict>;
/** Safe conversation projection; Platformo's workspace scope is bound by the authenticated host. */
export declare const playCanvasRingoConversationSchema: z.ZodObject<{
    id: z.ZodString;
    providerApplicationId: z.ZodString;
    providerName: z.ZodString;
    workspaceName: z.ZodNullable<z.ZodString>;
    lastSequence: z.ZodString;
    createdAt: z.ZodString;
}, z.core.$strict>;
/** Sender is projected by the host so the browser artifact never receives Platformo's senderId. */
export declare const playCanvasRingoMessageSchema: z.ZodObject<{
    id: z.ZodString;
    conversationId: z.ZodString;
    sequence: z.ZodString;
    sender: z.ZodEnum<{
        other: "other";
        self: "self";
    }>;
    content: z.ZodString;
    createdAt: z.ZodString;
}, z.core.$strict>;
export declare const playCanvasRingoConversationPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        providerApplicationId: z.ZodString;
        providerName: z.ZodString;
        workspaceName: z.ZodNullable<z.ZodString>;
        lastSequence: z.ZodString;
        createdAt: z.ZodString;
    }, z.core.$strict>>;
    nextCursor: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export declare const playCanvasRingoMessagePageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        conversationId: z.ZodString;
        sequence: z.ZodString;
        sender: z.ZodEnum<{
            other: "other";
            self: "self";
        }>;
        content: z.ZodString;
        createdAt: z.ZodString;
    }, z.core.$strict>>;
    nextCursor: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export declare const playCanvasRingoProvidersSchema: z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    providerApplicationId: z.ZodString;
    capability: z.ZodLiteral<"messaging.conversations">;
    contractVersion: z.ZodLiteral<"1">;
    providerName: z.ZodString;
}, z.core.$strict>>;
export declare const playCanvasRingoListProvidersRequestSchema: z.ZodObject<{
    locale: z.ZodOptional<z.ZodEnum<{
        en: "en";
        ru: "ru";
    }>>;
}, z.core.$strict>;
export declare const playCanvasRingoListConversationsRequestSchema: z.ZodObject<{
    cursor: z.ZodOptional<z.ZodString>;
    limit: z.ZodOptional<z.ZodNumber>;
    locale: z.ZodOptional<z.ZodEnum<{
        en: "en";
        ru: "ru";
    }>>;
}, z.core.$strict>;
export declare const playCanvasRingoCreateConversationRequestSchema: z.ZodObject<{
    providerApplicationId: z.ZodString;
    locale: z.ZodOptional<z.ZodEnum<{
        en: "en";
        ru: "ru";
    }>>;
}, z.core.$strict>;
export declare const playCanvasRingoListMessagesRequestSchema: z.ZodObject<{
    conversationId: z.ZodString;
    cursor: z.ZodOptional<z.ZodString>;
    limit: z.ZodOptional<z.ZodNumber>;
    locale: z.ZodOptional<z.ZodEnum<{
        en: "en";
        ru: "ru";
    }>>;
}, z.core.$strict>;
export declare const playCanvasRingoSendMessageRequestSchema: z.ZodObject<{
    conversationId: z.ZodString;
    content: z.ZodString;
    idempotencyKey: z.ZodString;
    locale: z.ZodOptional<z.ZodEnum<{
        en: "en";
        ru: "ru";
    }>>;
}, z.core.$strict>;
export declare const playCanvasRingoSendMessageResultSchema: z.ZodObject<{
    id: z.ZodString;
    conversationId: z.ZodString;
    sequence: z.ZodString;
    sender: z.ZodEnum<{
        other: "other";
        self: "self";
    }>;
    content: z.ZodString;
    createdAt: z.ZodString;
    idempotentReplay: z.ZodBoolean;
}, z.core.$strict>;
export type PlayCanvasRingoProvider = z.infer<typeof playCanvasRingoProviderSchema>;
export type PlayCanvasRingoConversation = z.infer<typeof playCanvasRingoConversationSchema>;
export type PlayCanvasRingoMessage = z.infer<typeof playCanvasRingoMessageSchema>;
export type PlayCanvasRingoPage<Item> = Readonly<{
    items: Item[];
    nextCursor: string | null;
}>;
export type PlayCanvasRingoListConversationsRequest = z.input<typeof playCanvasRingoListConversationsRequestSchema>;
export type PlayCanvasRingoCreateConversationRequest = z.infer<typeof playCanvasRingoCreateConversationRequestSchema>;
export type PlayCanvasRingoListMessagesRequest = z.input<typeof playCanvasRingoListMessagesRequestSchema>;
export type PlayCanvasRingoSendMessageRequest = z.infer<typeof playCanvasRingoSendMessageRequestSchema>;
export type PlayCanvasRingoSendMessageResult = z.infer<typeof playCanvasRingoSendMessageResultSchema>;
export type PlayCanvasRingoListProvidersRequest = z.infer<typeof playCanvasRingoListProvidersRequestSchema>;
/** Optional authenticated host service. Scope and credentials are supplied by the host, never by the UI artifact. */
export interface PlayCanvasRingoClient {
    listProviders(input?: PlayCanvasRingoListProvidersRequest): Promise<PlayCanvasRingoProvider[]>;
    listConversations(input?: PlayCanvasRingoListConversationsRequest): Promise<PlayCanvasRingoPage<PlayCanvasRingoConversation>>;
    createConversation(input: PlayCanvasRingoCreateConversationRequest): Promise<PlayCanvasRingoConversation>;
    listMessages(input: PlayCanvasRingoListMessagesRequest): Promise<PlayCanvasRingoPage<PlayCanvasRingoMessage>>;
    sendMessage(input: PlayCanvasRingoSendMessageRequest): Promise<PlayCanvasRingoSendMessageResult>;
}
