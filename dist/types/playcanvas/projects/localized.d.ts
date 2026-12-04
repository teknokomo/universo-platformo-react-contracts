import { z } from 'zod';
export type LocalizedContentSchemaVersion = '1';
export type LocaleCode = string;
export interface LocalizedContentEntry<T = string> {
    content: T;
    version: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface VersionedLocalizedContent<T = string> {
    _schema: LocalizedContentSchemaVersion;
    _primary: LocaleCode;
    locales: Record<LocaleCode, LocalizedContentEntry<T>>;
}
export type CodenameVLC = VersionedLocalizedContent<string>;
export declare const LocaleCodeSchema: z.ZodString;
export declare const LocalizedContentEntrySchema: z.ZodObject<{
    content: z.ZodUnknown;
    version: z.ZodNumber;
    isActive: z.ZodBoolean;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, z.core.$strip>;
export declare const VersionedLocalizedContentSchema: z.ZodObject<{
    _schema: z.ZodLiteral<"1">;
    _primary: z.ZodString;
    locales: z.ZodRecord<z.ZodString, z.ZodObject<{
        content: z.ZodUnknown;
        version: z.ZodNumber;
        isActive: z.ZodBoolean;
        createdAt: z.ZodString;
        updatedAt: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const LocalizedStringSchema: z.ZodObject<{
    _schema: z.ZodLiteral<"1">;
    _primary: z.ZodString;
    locales: z.ZodRecord<z.ZodString, z.ZodObject<{
        version: z.ZodNumber;
        isActive: z.ZodBoolean;
        createdAt: z.ZodString;
        updatedAt: z.ZodString;
        content: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const CodenameVLCSchema: z.ZodObject<{
    _schema: z.ZodLiteral<"1">;
    _primary: z.ZodString;
    locales: z.ZodRecord<z.ZodString, z.ZodObject<{
        version: z.ZodNumber;
        isActive: z.ZodBoolean;
        createdAt: z.ZodString;
        updatedAt: z.ZodString;
        content: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const LocalizedStringAllowEmptySchema: z.ZodObject<{
    _schema: z.ZodLiteral<"1">;
    _primary: z.ZodString;
    locales: z.ZodRecord<z.ZodString, z.ZodObject<{
        version: z.ZodNumber;
        isActive: z.ZodBoolean;
        createdAt: z.ZodString;
        updatedAt: z.ZodString;
        content: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const LocalizedStringOptionalSchema: z.ZodOptional<z.ZodNullable<z.ZodObject<{
    _schema: z.ZodLiteral<"1">;
    _primary: z.ZodString;
    locales: z.ZodRecord<z.ZodString, z.ZodObject<{
        version: z.ZodNumber;
        isActive: z.ZodBoolean;
        createdAt: z.ZodString;
        updatedAt: z.ZodString;
        content: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>>>;
