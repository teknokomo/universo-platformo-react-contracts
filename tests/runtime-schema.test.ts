import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { canonicalRuntimeJson, parseRuntimeSchemaDescriptor, type RuntimeSchemaDescriptor } from '../src/index.js'

const descriptor: RuntimeSchemaDescriptor = {
  format: 'universo-runtime-schema',
  formatVersion: 1,
  schemaId: 'org.example.runtime-state',
  schemaVersion: '1.0.0',
  root: {
    type: 'object',
    properties: {
      enabled: { type: 'boolean' },
      label: { type: 'string', minLength: 1, maxLength: 64 },
      position: { type: 'array', items: { type: 'number', minimum: -100, maximum: 100 }, minItems: 3, maxItems: 3 }
    },
    required: ['enabled', 'position'],
    additionalProperties: false
  }
}

describe('neutral runtime schema descriptors', () => {
  it('parses a bounded generic descriptor and rejects unknown fields', () => {
    expect(parseRuntimeSchemaDescriptor(descriptor)).toEqual(descriptor)
    expect(() => parseRuntimeSchemaDescriptor({ ...descriptor, productId: 'product-specific' })).toThrow()
    expect(() => parseRuntimeSchemaDescriptor({ ...descriptor, schemaId: `${descriptor.schemaId}\n` })).toThrow()
    expect(() => parseRuntimeSchemaDescriptor({ ...descriptor, schemaVersion: `${descriptor.schemaVersion}\n` })).toThrow()
    expect(() =>
      parseRuntimeSchemaDescriptor({
        ...descriptor,
        root: { type: 'string', minLength: 8, maxLength: 2 }
      })
    ).toThrow()
  })

  it('requires declared, unique required fields and consistent numeric bounds', () => {
    expect(() =>
      parseRuntimeSchemaDescriptor({
        ...descriptor,
        root: { type: 'object', properties: { count: { type: 'number' } }, required: ['missing'] }
      })
    ).toThrow()
    expect(() => parseRuntimeSchemaDescriptor({ ...descriptor, root: { type: 'number', minimum: 4, maximum: 2 } })).toThrow()
  })

  it('canonicalizes object keys recursively while preserving array order', () => {
    const left = { z: { second: 2, first: 1 }, a: [3, 2, 1] }
    const right = { a: [3, 2, 1], z: { first: 1, second: 2 } }
    expect(canonicalRuntimeJson(left)).toBe('{"a":[3,2,1],"z":{"first":1,"second":2}}')
    expect(canonicalRuntimeJson(left)).toBe(canonicalRuntimeJson(right))
    expect(canonicalRuntimeJson({ ...right, a: [1, 2, 3] })).not.toBe(canonicalRuntimeJson(left))
  })

  it('produces stable SHA-256 fingerprints for the canonical descriptor', () => {
    const reordered = {
      schemaVersion: descriptor.schemaVersion,
      schemaId: descriptor.schemaId,
      formatVersion: descriptor.formatVersion,
      format: descriptor.format,
      root: {
        ...descriptor.root,
        properties: {
          position: { type: 'array', items: { type: 'number', maximum: 100, minimum: -100 }, maxItems: 3, minItems: 3 },
          label: { type: 'string', maxLength: 64, minLength: 1 },
          enabled: { type: 'boolean' }
        }
      }
    }
    const fingerprint = (value: unknown) => createHash('sha256').update(canonicalRuntimeJson(value)).digest('hex')

    expect(fingerprint(descriptor)).toMatch(/^[a-f0-9]{64}$/)
    expect(fingerprint(descriptor)).toBe(fingerprint(reordered))
    expect(fingerprint({ ...descriptor, schemaVersion: '1.1.0' })).not.toBe(fingerprint(descriptor))
  })

  it('rejects non-serializable values, unsafe prototypes, accessors and oversized JSON', () => {
    expect(() => canonicalRuntimeJson({ value: Number.POSITIVE_INFINITY })).toThrow()
    expect(() => canonicalRuntimeJson({ value: undefined })).toThrow()
    expect(() => canonicalRuntimeJson({ value: 1n })).toThrow()
    expect(() => canonicalRuntimeJson(new Date())).toThrow()

    const cyclic: { self?: unknown } = {}
    cyclic.self = cyclic
    expect(() => canonicalRuntimeJson(cyclic)).toThrow()

    const unsafe = Object.create({ inherited: true }) as Record<string, unknown>
    unsafe.value = 1
    expect(() => canonicalRuntimeJson(unsafe)).toThrow()

    let getterInvoked = false
    const accessor = Object.defineProperty({}, 'value', {
      enumerable: true,
      get() {
        getterInvoked = true
        return 1
      }
    })
    expect(() => canonicalRuntimeJson(accessor)).toThrow()
    expect(getterInvoked).toBe(false)
    expect(() => canonicalRuntimeJson({ text: 'x'.repeat(65 * 1024) })).toThrow()
  })
})
