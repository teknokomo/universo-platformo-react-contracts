import { z } from 'zod';
export type PlayCanvasProjectJsonPrimitive = string | number | boolean | null;
export type PlayCanvasProjectJsonValue = PlayCanvasProjectJsonPrimitive | PlayCanvasProjectJsonValue[] | {
    [key: string]: PlayCanvasProjectJsonValue;
};
/** Iteratively validates bounded JSON values without recursive call-stack growth. */
export declare const isBoundedPlayCanvasProjectJsonValue: (value: unknown) => value is PlayCanvasProjectJsonValue;
export declare const playCanvasProjectJsonValueSchema: z.ZodType<PlayCanvasProjectJsonValue>;
export declare const playCanvasProjectMetadataSchema: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<PlayCanvasProjectJsonValue, PlayCanvasProjectJsonValue>>, unknown>;
export declare const playCanvasProjectSettingsSchema: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<PlayCanvasProjectJsonValue, PlayCanvasProjectJsonValue>>, unknown>;
export declare const playCanvasProjectPayloadSchema: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<PlayCanvasProjectJsonValue, PlayCanvasProjectJsonValue>>, unknown>;
export declare const playCanvasProjectParsedAttributesSchema: z.ZodPreprocess<z.ZodRecord<z.ZodString, z.ZodCustom<PlayCanvasProjectJsonValue, PlayCanvasProjectJsonValue>>, unknown>;
