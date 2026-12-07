"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playCanvasRingoSendMessageResultSchema = exports.playCanvasRingoSendMessageRequestSchema = exports.playCanvasRingoListMessagesRequestSchema = exports.playCanvasRingoCreateConversationRequestSchema = exports.playCanvasRingoListConversationsRequestSchema = exports.playCanvasRingoListProvidersRequestSchema = exports.playCanvasRingoProvidersSchema = exports.playCanvasRingoMessagePageSchema = exports.playCanvasRingoConversationPageSchema = exports.playCanvasRingoMessageSchema = exports.playCanvasRingoConversationSchema = exports.playCanvasRingoProviderSchema = exports.PLAYCANVAS_RINGO_LIMITS = exports.PLAYCANVAS_RINGO_BACKEND_CONTRACT_VERSION = exports.PLAYCANVAS_RINGO_PROVIDER_CAPABILITY = exports.PLAYCANVAS_RINGO_HOST_SERVICE = exports.PLAYCANVAS_RINGO_CAPABILITY_VERSION = void 0;
const zod_1 = require("zod");
const source_lock_js_1 = require("../publication/source-lock.js");
exports.PLAYCANVAS_RINGO_CAPABILITY_VERSION = 1;
exports.PLAYCANVAS_RINGO_HOST_SERVICE = 'ringo.messaging.v1';
exports.PLAYCANVAS_RINGO_PROVIDER_CAPABILITY = 'messaging.conversations';
exports.PLAYCANVAS_RINGO_BACKEND_CONTRACT_VERSION = '1';
exports.PLAYCANVAS_RINGO_LIMITS = Object.freeze({
    maxProviders: 100,
    maxPageSize: 100,
    maxCursorLength: 512,
    maxMessageLength: 20_000
});
const localeSchema = zod_1.z.enum(['en', 'ru']);
const timestampSchema = zod_1.z.string().datetime({ offset: true });
const requestCursorSchema = zod_1.z
    .string()
    .max(exports.PLAYCANVAS_RINGO_LIMITS.maxCursorLength)
    .refine((value) => value === value.trim() &&
    ![...value].some((character) => {
        const codePoint = character.codePointAt(0) ?? 0;
        return codePoint <= 0x1f || codePoint === 0x7f;
    }));
const nextCursorSchema = requestCursorSchema.min(1);
const pageLimitSchema = zod_1.z.number().int().min(1).max(exports.PLAYCANVAS_RINGO_LIMITS.maxPageSize);
const sequenceSchema = zod_1.z
    .string()
    .regex(/^(?:0|[1-9]\d{0,18})(?![\s\S])/u)
    .refine((value) => value.length < 19 || value <= '9223372036854775807', 'Expected a signed 64-bit sequence');
const messageContentSchema = zod_1.z
    .string()
    .min(1)
    .max(exports.PLAYCANVAS_RINGO_LIMITS.maxMessageLength)
    .refine((value) => value.trim().length > 0, 'Message content must not be blank');
/** Safe provider link projection of Platformo's Ringo provider response; workspace scope stays host-owned. */
exports.playCanvasRingoProviderSchema = zod_1.z
    .object({
    id: source_lock_js_1.uuidV7IdentifierSchema,
    providerApplicationId: source_lock_js_1.uuidV7IdentifierSchema,
    capability: zod_1.z.literal(exports.PLAYCANVAS_RINGO_PROVIDER_CAPABILITY),
    contractVersion: zod_1.z.literal(exports.PLAYCANVAS_RINGO_BACKEND_CONTRACT_VERSION),
    providerName: zod_1.z.string().min(1).max(512)
})
    .strict();
/** Safe conversation projection; Platformo's workspace scope is bound by the authenticated host. */
exports.playCanvasRingoConversationSchema = zod_1.z
    .object({
    id: source_lock_js_1.uuidV7IdentifierSchema,
    providerApplicationId: source_lock_js_1.uuidV7IdentifierSchema,
    providerName: zod_1.z.string().min(1).max(512),
    workspaceName: zod_1.z.string().max(512).nullable(),
    lastSequence: sequenceSchema,
    createdAt: timestampSchema
})
    .strict();
/** Sender is projected by the host so the browser artifact never receives Platformo's senderId. */
exports.playCanvasRingoMessageSchema = zod_1.z
    .object({
    id: source_lock_js_1.uuidV7IdentifierSchema,
    conversationId: source_lock_js_1.uuidV7IdentifierSchema,
    sequence: sequenceSchema,
    sender: zod_1.z.enum(['self', 'other']),
    content: messageContentSchema,
    createdAt: timestampSchema
})
    .strict();
const createPlayCanvasRingoPageSchema = (itemSchema) => zod_1.z
    .object({
    items: zod_1.z.array(itemSchema).max(exports.PLAYCANVAS_RINGO_LIMITS.maxPageSize),
    nextCursor: nextCursorSchema.nullable()
})
    .strict();
exports.playCanvasRingoConversationPageSchema = createPlayCanvasRingoPageSchema(exports.playCanvasRingoConversationSchema);
exports.playCanvasRingoMessagePageSchema = createPlayCanvasRingoPageSchema(exports.playCanvasRingoMessageSchema);
exports.playCanvasRingoProvidersSchema = zod_1.z.array(exports.playCanvasRingoProviderSchema).max(exports.PLAYCANVAS_RINGO_LIMITS.maxProviders);
exports.playCanvasRingoListProvidersRequestSchema = zod_1.z.object({ locale: localeSchema.optional() }).strict();
exports.playCanvasRingoListConversationsRequestSchema = zod_1.z
    .object({
    cursor: requestCursorSchema.optional(),
    limit: pageLimitSchema.optional(),
    locale: localeSchema.optional()
})
    .strict();
exports.playCanvasRingoCreateConversationRequestSchema = zod_1.z
    .object({
    providerApplicationId: source_lock_js_1.uuidV7IdentifierSchema,
    locale: localeSchema.optional()
})
    .strict();
exports.playCanvasRingoListMessagesRequestSchema = zod_1.z
    .object({
    conversationId: source_lock_js_1.uuidV7IdentifierSchema,
    cursor: requestCursorSchema.optional(),
    limit: pageLimitSchema.optional(),
    locale: localeSchema.optional()
})
    .strict();
exports.playCanvasRingoSendMessageRequestSchema = zod_1.z
    .object({
    conversationId: source_lock_js_1.uuidV7IdentifierSchema,
    content: messageContentSchema,
    idempotencyKey: source_lock_js_1.uuidV7IdentifierSchema,
    locale: localeSchema.optional()
})
    .strict();
exports.playCanvasRingoSendMessageResultSchema = exports.playCanvasRingoMessageSchema.extend({ idempotentReplay: zod_1.z.boolean() }).strict();
