import { z } from 'zod'
import {
  PLAYCANVAS_PROJECT_JSON_MAX_ARRAY_LENGTH,
  PLAYCANVAS_PROJECT_JSON_MAX_DEPTH,
  PLAYCANVAS_PROJECT_JSON_MAX_NODES,
  PLAYCANVAS_PROJECT_JSON_MAX_OBJECT_KEYS,
  PLAYCANVAS_PROJECT_JSON_MAX_STRING_LENGTH,
  PLAYCANVAS_PROJECT_METADATA_MAX_BYTES,
  PLAYCANVAS_PROJECT_PARSED_ATTRIBUTES_MAX_BYTES,
  PLAYCANVAS_PROJECT_PAYLOAD_MAX_BYTES,
  PLAYCANVAS_PROJECT_SETTINGS_MAX_BYTES
} from './constants.js'

export type PlayCanvasProjectJsonPrimitive = string | number | boolean | null
export type PlayCanvasProjectJsonValue =
  | PlayCanvasProjectJsonPrimitive
  | PlayCanvasProjectJsonValue[]
  | { [key: string]: PlayCanvasProjectJsonValue }

const unsafePlayCanvasProjectJsonKeys = new Set(['__proto__', 'prototype', 'constructor'])

const isPlainPlayCanvasProjectObject = (value: unknown): value is Record<string, unknown> => {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) return false
  try {
    const prototype = Object.getPrototypeOf(value)
    return prototype === Object.prototype || prototype === null
  } catch {
    return false
  }
}

/** Iteratively validates bounded JSON values without recursive call-stack growth. */
export const isBoundedPlayCanvasProjectJsonValue = (value: unknown): value is PlayCanvasProjectJsonValue => {
  const pending: Array<{ value: unknown; depth: number; exit?: boolean }> = [{ value, depth: 0 }]
  const active = new WeakSet<object>()
  let nodes = 0

  while (pending.length > 0) {
    const current = pending.pop() as { value: unknown; depth: number; exit?: boolean }
    nodes += 1
    if (nodes > PLAYCANVAS_PROJECT_JSON_MAX_NODES || current.depth > PLAYCANVAS_PROJECT_JSON_MAX_DEPTH) return false

    if (current.exit) {
      if (current.value && typeof current.value === 'object') {
        active.delete(current.value)
      }
      continue
    }

    if (current.value === null || typeof current.value === 'boolean') continue
    if (typeof current.value === 'string') {
      if (current.value.length > PLAYCANVAS_PROJECT_JSON_MAX_STRING_LENGTH) return false
      continue
    }
    if (typeof current.value === 'number') {
      if (!Number.isFinite(current.value)) return false
      continue
    }
    if (typeof current.value !== 'object') return false
    if (active.has(current.value)) return false
    active.add(current.value)

    if (Array.isArray(current.value)) {
      if (current.value.length > PLAYCANVAS_PROJECT_JSON_MAX_ARRAY_LENGTH) return false
      pending.push({ value: current.value, depth: current.depth, exit: true })
      for (let index = current.value.length - 1; index >= 0; index -= 1) {
        pending.push({ value: current.value[index], depth: current.depth + 1 })
      }
      continue
    }

    if (!isPlainPlayCanvasProjectObject(current.value)) return false
    let entries: Array<[string, unknown]>
    try {
      entries = Object.entries(current.value)
    } catch {
      return false
    }
    if (entries.length > PLAYCANVAS_PROJECT_JSON_MAX_OBJECT_KEYS) return false
    pending.push({ value: current.value, depth: current.depth, exit: true })
    for (let index = entries.length - 1; index >= 0; index -= 1) {
      const entry = entries[index]
      if (!entry) return false
      const [key, child] = entry
      if (unsafePlayCanvasProjectJsonKeys.has(key) || key.length > 160) return false
      pending.push({ value: child, depth: current.depth + 1 })
    }
  }

  return true
}

const playCanvasProjectJsonBytes = (value: unknown): number | null => {
  try {
    const serialized = JSON.stringify(value)
    if (serialized === undefined) return null
    return typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(serialized).byteLength : serialized.length
  } catch {
    return null
  }
}

const createBoundedPlayCanvasProjectJsonObjectSchema = (maxBytes: number, fieldName: string) =>
  z
    .preprocess((value) => {
      if (!isPlainPlayCanvasProjectObject(value)) return value
      try {
        return Object.keys(value).some((key) => unsafePlayCanvasProjectJsonKeys.has(key)) ? undefined : value
      } catch {
        return undefined
      }
    }, z.record(z.string().min(1).max(160), z.custom<PlayCanvasProjectJsonValue>(isBoundedPlayCanvasProjectJsonValue)))
    .superRefine((value, context) => {
      const keys = Object.keys(value)
      if (keys.length > PLAYCANVAS_PROJECT_JSON_MAX_OBJECT_KEYS) {
        context.addIssue({
          code: 'custom',
          message: `${fieldName} contains too many fields`
        })
      }
      for (const key of keys) {
        if (unsafePlayCanvasProjectJsonKeys.has(key)) {
          context.addIssue({
            code: 'custom',
            path: [key],
            message: `${fieldName} contains a reserved key`
          })
        }
      }
      const bytes = playCanvasProjectJsonBytes(value)
      if (bytes === null || bytes > maxBytes) {
        context.addIssue({ code: 'custom', message: `${fieldName} exceeds its JSON size limit` })
      }
    })

export const playCanvasProjectJsonValueSchema: z.ZodType<PlayCanvasProjectJsonValue> = z.custom<PlayCanvasProjectJsonValue>(
  isBoundedPlayCanvasProjectJsonValue,
  { message: 'Value is not a bounded PlayCanvas JSON value' }
)

export const playCanvasProjectMetadataSchema = createBoundedPlayCanvasProjectJsonObjectSchema(
  PLAYCANVAS_PROJECT_METADATA_MAX_BYTES,
  'PlayCanvas project metadata'
)
export const playCanvasProjectSettingsSchema = createBoundedPlayCanvasProjectJsonObjectSchema(
  PLAYCANVAS_PROJECT_SETTINGS_MAX_BYTES,
  'PlayCanvas project settings'
)
export const playCanvasProjectPayloadSchema = createBoundedPlayCanvasProjectJsonObjectSchema(
  PLAYCANVAS_PROJECT_PAYLOAD_MAX_BYTES,
  'PlayCanvas project payload'
)
export const playCanvasProjectParsedAttributesSchema = createBoundedPlayCanvasProjectJsonObjectSchema(
  PLAYCANVAS_PROJECT_PARSED_ATTRIBUTES_MAX_BYTES,
  'PlayCanvas parsed attributes'
)
