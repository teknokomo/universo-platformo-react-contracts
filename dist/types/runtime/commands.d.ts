import { z } from 'zod';
import { type RuntimeSerializableValue } from './serializable.js';
export declare const RUNTIME_COMMAND_CONTRACT_VERSION: 1;
export declare const RUNTIME_COMMAND_SCOPES: readonly ["runtime", "session"];
export type RuntimeCommandScope = (typeof RUNTIME_COMMAND_SCOPES)[number];
export interface RuntimeCommandEnvelope<TCommandName extends string = string> {
    readonly contractVersion: typeof RUNTIME_COMMAND_CONTRACT_VERSION;
    readonly operationId: string;
    readonly scope: RuntimeCommandScope;
    readonly commandName: TCommandName;
    readonly payload: {
        readonly [key: string]: RuntimeSerializableValue;
    };
}
/**
 * Server supplied context, created only after the host authenticates and authorizes a request.
 * It is deliberately not part of the browser envelope or accepted by its parser.
 */
export interface AuthorizedRuntimeCommandContext {
    readonly actorId: string;
    readonly workspaceId: string;
    readonly applicationId: string;
    readonly runtimeId: string;
    readonly role: string | null;
    readonly permissions: readonly string[];
    readonly canControl: boolean;
    readonly productRevision: string;
}
export type RuntimeCommandErrorCode = 'invalid-command' | 'invalid-scope' | 'unauthorized' | 'conflict' | 'not-found' | 'failed';
export type RuntimeCommandResult = {
    readonly contractVersion: typeof RUNTIME_COMMAND_CONTRACT_VERSION;
    readonly operationId: string;
    readonly status: 'accepted' | 'completed';
    readonly result?: RuntimeSerializableValue;
} | {
    readonly contractVersion: typeof RUNTIME_COMMAND_CONTRACT_VERSION;
    readonly operationId: string;
    readonly status: 'rejected';
    readonly error: {
        readonly code: RuntimeCommandErrorCode;
    };
};
export declare function createRuntimeCommandEnvelopeSchema<const TCommandNames extends readonly [string, ...string[]]>(supportedCommandNames: TCommandNames): z.ZodType<RuntimeCommandEnvelope<TCommandNames[number]>>;
export declare function parseRuntimeCommandEnvelope<const TCommandNames extends readonly [string, ...string[]]>(input: unknown, supportedCommandNames: TCommandNames): RuntimeCommandEnvelope<TCommandNames[number]>;
export declare const runtimeCommandResultSchema: z.ZodPipe<z.ZodPipe<z.ZodType<unknown, unknown, z.core.$ZodTypeInternals<unknown, unknown>>, z.ZodDiscriminatedUnion<[z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    operationId: z.ZodString;
    status: z.ZodLiteral<"accepted">;
    result: z.ZodOptional<z.ZodUnknown>;
}, z.core.$strict>, z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    operationId: z.ZodString;
    status: z.ZodLiteral<"completed">;
    result: z.ZodOptional<z.ZodUnknown>;
}, z.core.$strict>, z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    operationId: z.ZodString;
    status: z.ZodLiteral<"rejected">;
    error: z.ZodObject<{
        code: z.ZodEnum<{
            unauthorized: "unauthorized";
            "invalid-command": "invalid-command";
            "invalid-scope": "invalid-scope";
            conflict: "conflict";
            "not-found": "not-found";
            failed: "failed";
        }>;
    }, z.core.$strict>;
}, z.core.$strict>], "status">>, z.ZodTransform<{
    readonly contractVersion: typeof RUNTIME_COMMAND_CONTRACT_VERSION;
    readonly operationId: string;
    readonly status: "accepted" | "completed";
    readonly result?: RuntimeSerializableValue;
} | {
    readonly contractVersion: typeof RUNTIME_COMMAND_CONTRACT_VERSION;
    readonly operationId: string;
    readonly status: "rejected";
    readonly error: {
        readonly code: RuntimeCommandErrorCode;
    };
}, {
    contractVersion: 1;
    operationId: string;
    status: "accepted";
    result?: unknown;
} | {
    contractVersion: 1;
    operationId: string;
    status: "completed";
    result?: unknown;
} | {
    contractVersion: 1;
    operationId: string;
    status: "rejected";
    error: {
        code: "unauthorized" | "invalid-command" | "invalid-scope" | "conflict" | "not-found" | "failed";
    };
}>>;
export declare function parseRuntimeCommandResult(input: unknown): RuntimeCommandResult;
