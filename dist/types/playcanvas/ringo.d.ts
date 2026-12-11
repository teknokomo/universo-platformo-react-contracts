import { z } from 'zod';
export declare const PLAYCANVAS_RINGO_CAPABILITY_VERSION: 2;
export declare const PLAYCANVAS_RINGO_V1_HOST_SERVICE: "ringo.messaging.v1";
export declare const PLAYCANVAS_RINGO_HOST_SERVICE: "ringo.messaging.v2";
export declare const PLAYCANVAS_RINGO_PROVIDER_CAPABILITY: "messaging.conversations";
export declare const PLAYCANVAS_RINGO_BACKEND_CONTRACT_VERSION: "2";
export declare const PLAYCANVAS_RINGO_LIMITS: Readonly<{
    maxProviders: 100;
    maxPageSize: 100;
    maxCursorLength: 512;
    maxMessageLength: 20000;
    maxAttachmentBytes: number;
    maxFileNameLength: 180;
    maxAttachmentsPerMessage: 1;
}>;
export declare const PLAYCANVAS_RINGO_ATTACHMENT_MEDIA_TYPES: readonly ["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"];
export declare const playCanvasRingoSystemEventSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"mission_completed">;
    missionName: z.ZodObject<{
        en: z.ZodString;
        ru: z.ZodString;
    }, z.core.$strict>;
    rewardLabel: z.ZodOptional<z.ZodObject<{
        en: z.ZodString;
        ru: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"organization_member_joined">;
    organizationName: z.ZodObject<{
        en: z.ZodString;
        ru: z.ZodString;
    }, z.core.$strict>;
    memberName: z.ZodObject<{
        en: z.ZodString;
        ru: z.ZodString;
    }, z.core.$strict>;
}, z.core.$strict>], "type">;
export declare const playCanvasRingoAttachmentSchema: z.ZodObject<{
    id: z.ZodString;
    fileName: z.ZodString;
    mediaType: z.ZodEnum<{
        "image/png": "image/png";
        "image/jpeg": "image/jpeg";
        "image/webp": "image/webp";
        "text/plain": "text/plain";
        "application/pdf": "application/pdf";
    }>;
    byteSize: z.ZodNumber;
    sha256: z.ZodString;
}, z.core.$strict>;
/** Safe provider link projection of Platformo's Ringo provider response; workspace scope stays host-owned. */
export declare const playCanvasRingoProviderSchema: z.ZodObject<{
    id: z.ZodString;
    providerApplicationId: z.ZodString;
    capability: z.ZodLiteral<"messaging.conversations">;
    contractVersion: z.ZodLiteral<"2">;
    providerName: z.ZodString;
}, z.core.$strict>;
/** Safe conversation projection; Platformo's workspace scope is bound by the authenticated host. */
export declare const playCanvasRingoConversationSchema: z.ZodObject<{
    id: z.ZodString;
    providerApplicationId: z.ZodString;
    providerName: z.ZodString;
    workspaceName: z.ZodNullable<z.ZodString>;
    lastSequence: z.ZodString;
    unreadCount: z.ZodNumber;
    isSystemEventStream: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodString;
}, z.core.$strict>;
export declare const playCanvasRingoMessageSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    id: z.ZodString;
    conversationId: z.ZodString;
    sequence: z.ZodString;
    messageType: z.ZodLiteral<"user">;
    sender: z.ZodEnum<{
        other: "other";
        self: "self";
    }>;
    content: z.ZodString;
    createdAt: z.ZodString;
    systemEvent: z.ZodNull;
    attachments: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        fileName: z.ZodString;
        mediaType: z.ZodEnum<{
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "text/plain": "text/plain";
            "application/pdf": "application/pdf";
        }>;
        byteSize: z.ZodNumber;
        sha256: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>, z.ZodObject<{
    id: z.ZodString;
    conversationId: z.ZodString;
    sequence: z.ZodString;
    messageType: z.ZodLiteral<"system">;
    sender: z.ZodLiteral<"system">;
    content: z.ZodLiteral<"">;
    createdAt: z.ZodString;
    systemEvent: z.ZodDiscriminatedUnion<[z.ZodObject<{
        type: z.ZodLiteral<"mission_completed">;
        missionName: z.ZodObject<{
            en: z.ZodString;
            ru: z.ZodString;
        }, z.core.$strict>;
        rewardLabel: z.ZodOptional<z.ZodObject<{
            en: z.ZodString;
            ru: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"organization_member_joined">;
        organizationName: z.ZodObject<{
            en: z.ZodString;
            ru: z.ZodString;
        }, z.core.$strict>;
        memberName: z.ZodObject<{
            en: z.ZodString;
            ru: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>], "type">;
    attachments: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        fileName: z.ZodString;
        mediaType: z.ZodEnum<{
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "text/plain": "text/plain";
            "application/pdf": "application/pdf";
        }>;
        byteSize: z.ZodNumber;
        sha256: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>], "messageType">;
export declare const playCanvasRingoConversationPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        providerApplicationId: z.ZodString;
        providerName: z.ZodString;
        workspaceName: z.ZodNullable<z.ZodString>;
        lastSequence: z.ZodString;
        unreadCount: z.ZodNumber;
        isSystemEventStream: z.ZodDefault<z.ZodBoolean>;
        createdAt: z.ZodString;
    }, z.core.$strict>>;
    nextCursor: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export declare const playCanvasRingoMessagePageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        id: z.ZodString;
        conversationId: z.ZodString;
        sequence: z.ZodString;
        messageType: z.ZodLiteral<"user">;
        sender: z.ZodEnum<{
            other: "other";
            self: "self";
        }>;
        content: z.ZodString;
        createdAt: z.ZodString;
        systemEvent: z.ZodNull;
        attachments: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            fileName: z.ZodString;
            mediaType: z.ZodEnum<{
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "text/plain": "text/plain";
                "application/pdf": "application/pdf";
            }>;
            byteSize: z.ZodNumber;
            sha256: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>, z.ZodObject<{
        id: z.ZodString;
        conversationId: z.ZodString;
        sequence: z.ZodString;
        messageType: z.ZodLiteral<"system">;
        sender: z.ZodLiteral<"system">;
        content: z.ZodLiteral<"">;
        createdAt: z.ZodString;
        systemEvent: z.ZodDiscriminatedUnion<[z.ZodObject<{
            type: z.ZodLiteral<"mission_completed">;
            missionName: z.ZodObject<{
                en: z.ZodString;
                ru: z.ZodString;
            }, z.core.$strict>;
            rewardLabel: z.ZodOptional<z.ZodObject<{
                en: z.ZodString;
                ru: z.ZodString;
            }, z.core.$strict>>;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"organization_member_joined">;
            organizationName: z.ZodObject<{
                en: z.ZodString;
                ru: z.ZodString;
            }, z.core.$strict>;
            memberName: z.ZodObject<{
                en: z.ZodString;
                ru: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>], "type">;
        attachments: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            fileName: z.ZodString;
            mediaType: z.ZodEnum<{
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "text/plain": "text/plain";
                "application/pdf": "application/pdf";
            }>;
            byteSize: z.ZodNumber;
            sha256: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>], "messageType">>;
    nextCursor: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export declare const playCanvasRingoProvidersSchema: z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    providerApplicationId: z.ZodString;
    capability: z.ZodLiteral<"messaging.conversations">;
    contractVersion: z.ZodLiteral<"2">;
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
export declare const playCanvasRingoAttachmentUploadSchema: z.ZodObject<{
    fileName: z.ZodString;
    mediaType: z.ZodEnum<{
        "image/png": "image/png";
        "image/jpeg": "image/jpeg";
        "image/webp": "image/webp";
        "text/plain": "text/plain";
        "application/pdf": "application/pdf";
    }>;
    content: z.ZodInstanceOf<Uint8Array<ArrayBuffer>>;
}, z.core.$strict>;
export declare const playCanvasRingoSendMessageRequestSchema: z.ZodObject<{
    conversationId: z.ZodString;
    content: z.ZodString;
    idempotencyKey: z.ZodString;
    attachment: z.ZodOptional<z.ZodObject<{
        fileName: z.ZodString;
        mediaType: z.ZodEnum<{
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "text/plain": "text/plain";
            "application/pdf": "application/pdf";
        }>;
        content: z.ZodInstanceOf<Uint8Array<ArrayBuffer>>;
    }, z.core.$strict>>;
    locale: z.ZodOptional<z.ZodEnum<{
        en: "en";
        ru: "ru";
    }>>;
}, z.core.$strict>;
export declare const playCanvasRingoSendMessageResultSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    id: z.ZodString;
    conversationId: z.ZodString;
    sequence: z.ZodString;
    messageType: z.ZodLiteral<"user">;
    sender: z.ZodEnum<{
        other: "other";
        self: "self";
    }>;
    content: z.ZodString;
    createdAt: z.ZodString;
    systemEvent: z.ZodNull;
    attachments: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        fileName: z.ZodString;
        mediaType: z.ZodEnum<{
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "text/plain": "text/plain";
            "application/pdf": "application/pdf";
        }>;
        byteSize: z.ZodNumber;
        sha256: z.ZodString;
    }, z.core.$strict>>;
    idempotentReplay: z.ZodBoolean;
}, z.core.$strict>, z.ZodObject<{
    id: z.ZodString;
    conversationId: z.ZodString;
    sequence: z.ZodString;
    messageType: z.ZodLiteral<"system">;
    sender: z.ZodLiteral<"system">;
    content: z.ZodLiteral<"">;
    createdAt: z.ZodString;
    systemEvent: z.ZodDiscriminatedUnion<[z.ZodObject<{
        type: z.ZodLiteral<"mission_completed">;
        missionName: z.ZodObject<{
            en: z.ZodString;
            ru: z.ZodString;
        }, z.core.$strict>;
        rewardLabel: z.ZodOptional<z.ZodObject<{
            en: z.ZodString;
            ru: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"organization_member_joined">;
        organizationName: z.ZodObject<{
            en: z.ZodString;
            ru: z.ZodString;
        }, z.core.$strict>;
        memberName: z.ZodObject<{
            en: z.ZodString;
            ru: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>], "type">;
    attachments: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        fileName: z.ZodString;
        mediaType: z.ZodEnum<{
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "text/plain": "text/plain";
            "application/pdf": "application/pdf";
        }>;
        byteSize: z.ZodNumber;
        sha256: z.ZodString;
    }, z.core.$strict>>;
    idempotentReplay: z.ZodBoolean;
}, z.core.$strict>], "messageType">;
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
export type PlayCanvasRingoAttachment = z.infer<typeof playCanvasRingoAttachmentSchema>;
export type PlayCanvasRingoSystemEvent = z.infer<typeof playCanvasRingoSystemEventSchema>;
export type PlayCanvasRingoAttachmentUpload = z.infer<typeof playCanvasRingoAttachmentUploadSchema>;
export type PlayCanvasRingoSendMessageInput = PlayCanvasRingoSendMessageRequest;
/** Optional authenticated host service. Scope and credentials are supplied by the host, never by the UI artifact. */
export interface PlayCanvasRingoClient {
    listProviders(input?: PlayCanvasRingoListProvidersRequest): Promise<PlayCanvasRingoProvider[]>;
    listConversations(input?: PlayCanvasRingoListConversationsRequest): Promise<PlayCanvasRingoPage<PlayCanvasRingoConversation>>;
    createConversation(input: PlayCanvasRingoCreateConversationRequest): Promise<PlayCanvasRingoConversation>;
    listMessages(input: PlayCanvasRingoListMessagesRequest): Promise<PlayCanvasRingoPage<PlayCanvasRingoMessage>>;
    sendMessage(input: PlayCanvasRingoSendMessageInput): Promise<PlayCanvasRingoSendMessageResult>;
    downloadAttachment(input: {
        conversationId: string;
        attachmentId: string;
    }): Promise<Uint8Array>;
}
