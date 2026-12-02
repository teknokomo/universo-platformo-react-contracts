import { z } from 'zod'

export type LocalizedContentSchemaVersion = '1'
export type LocaleCode = string

export interface LocalizedContentEntry<T = string> {
  content: T
  version: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface VersionedLocalizedContent<T = string> {
  _schema: LocalizedContentSchemaVersion
  _primary: LocaleCode
  locales: Record<LocaleCode, LocalizedContentEntry<T>>
}

export type CodenameVLC = VersionedLocalizedContent<string>

export const LocaleCodeSchema = z
  .string()
  .min(2, 'Locale code must be at least 2 characters')
  .max(10, 'Locale code must be at most 10 characters')
  .regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Invalid locale code format')

export const LocalizedContentEntrySchema = z.object({
  content: z.unknown(),
  version: z.number().int().positive(),
  isActive: z.boolean(),
  createdAt: z.string().datetime({ message: 'createdAt must be ISO 8601 format' }),
  updatedAt: z.string().datetime({ message: 'updatedAt must be ISO 8601 format' })
})

export const VersionedLocalizedContentSchema = z.object({
  _schema: z.literal('1' satisfies LocalizedContentSchemaVersion),
  _primary: LocaleCodeSchema,
  locales: z.record(LocaleCodeSchema, LocalizedContentEntrySchema).refine((locales) => Object.keys(locales).length > 0, {
    message: 'At least one locale is required'
  })
})

export const LocalizedStringSchema = VersionedLocalizedContentSchema.extend({
  locales: z.record(
    LocaleCodeSchema,
    LocalizedContentEntrySchema.extend({
      content: z.string().min(1, 'Content cannot be empty')
    })
  )
})

export const CodenameVLCSchema = LocalizedStringSchema.superRefine((value, context) => {
  const primaryEntry = value.locales[value._primary]
  if (!primaryEntry || typeof primaryEntry.content !== 'string' || primaryEntry.content.trim().length === 0) {
    context.addIssue({
      code: 'custom',
      path: ['locales', value._primary, 'content'],
      message: 'Primary locale codename must be a non-empty string'
    })
  }
})

export const LocalizedStringAllowEmptySchema = VersionedLocalizedContentSchema.extend({
  locales: z.record(
    LocaleCodeSchema,
    LocalizedContentEntrySchema.extend({
      content: z.string()
    })
  )
})

export const LocalizedStringOptionalSchema = LocalizedStringAllowEmptySchema.nullable().optional()
