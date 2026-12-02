"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalizedStringOptionalSchema = exports.LocalizedStringAllowEmptySchema = exports.CodenameVLCSchema = exports.LocalizedStringSchema = exports.VersionedLocalizedContentSchema = exports.LocalizedContentEntrySchema = exports.LocaleCodeSchema = void 0;
const zod_1 = require("zod");
exports.LocaleCodeSchema = zod_1.z
    .string()
    .min(2, 'Locale code must be at least 2 characters')
    .max(10, 'Locale code must be at most 10 characters')
    .regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Invalid locale code format');
exports.LocalizedContentEntrySchema = zod_1.z.object({
    content: zod_1.z.unknown(),
    version: zod_1.z.number().int().positive(),
    isActive: zod_1.z.boolean(),
    createdAt: zod_1.z.string().datetime({ message: 'createdAt must be ISO 8601 format' }),
    updatedAt: zod_1.z.string().datetime({ message: 'updatedAt must be ISO 8601 format' })
});
exports.VersionedLocalizedContentSchema = zod_1.z.object({
    _schema: zod_1.z.literal('1'),
    _primary: exports.LocaleCodeSchema,
    locales: zod_1.z.record(exports.LocaleCodeSchema, exports.LocalizedContentEntrySchema).refine((locales) => Object.keys(locales).length > 0, {
        message: 'At least one locale is required'
    })
});
exports.LocalizedStringSchema = exports.VersionedLocalizedContentSchema.extend({
    locales: zod_1.z.record(exports.LocaleCodeSchema, exports.LocalizedContentEntrySchema.extend({
        content: zod_1.z.string().min(1, 'Content cannot be empty')
    }))
});
exports.CodenameVLCSchema = exports.LocalizedStringSchema.superRefine((value, context) => {
    const primaryEntry = value.locales[value._primary];
    if (!primaryEntry || typeof primaryEntry.content !== 'string' || primaryEntry.content.trim().length === 0) {
        context.addIssue({
            code: 'custom',
            path: ['locales', value._primary, 'content'],
            message: 'Primary locale codename must be a non-empty string'
        });
    }
});
exports.LocalizedStringAllowEmptySchema = exports.VersionedLocalizedContentSchema.extend({
    locales: zod_1.z.record(exports.LocaleCodeSchema, exports.LocalizedContentEntrySchema.extend({
        content: zod_1.z.string()
    }))
});
exports.LocalizedStringOptionalSchema = exports.LocalizedStringAllowEmptySchema.nullable().optional();
