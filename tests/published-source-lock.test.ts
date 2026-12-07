import { describe, expect, expectTypeOf, it } from 'vitest'
import { normalizePublishedSourceLock, publishedSourceLockSchema, type PublishedSourceLock } from '@teknokomo/platformo-react-contracts'

const sourceFile = { path: 'src/zeta.ts', sha256: 'b'.repeat(64) }
const otherSourceFile = { path: 'src/alpha.ts', sha256: 'c'.repeat(64) }
const sourceReference: PublishedSourceLock['sources'][number] = {
  sourceId: 'shared-library',
  revision: 'a'.repeat(40),
  files: [sourceFile, otherSourceFile]
}

const sourceLock: PublishedSourceLock = {
  schemaVersion: 1,
  sources: [sourceReference]
}

describe('published source lock contracts', () => {
  it('parses a strict serializable lock through the package root export', () => {
    expect(publishedSourceLockSchema.parse(sourceLock)).toEqual(sourceLock)
    expectTypeOf<PublishedSourceLock['sources'][number]['revision']>().toEqualTypeOf<string>()
  })

  it('rejects invalid immutable revisions and SHA-256 digests', () => {
    expect(
      publishedSourceLockSchema.safeParse({
        ...sourceLock,
        sources: [{ ...sourceReference, revision: 'main' }]
      }).success
    ).toBe(false)
    expect(
      publishedSourceLockSchema.safeParse({
        ...sourceLock,
        sources: [
          {
            ...sourceReference,
            files: [{ path: 'src/index.ts', sha256: 'not-a-digest' }]
          }
        ]
      }).success
    ).toBe(false)
    expect(
      publishedSourceLockSchema.safeParse({
        ...sourceLock,
        sources: [{ ...sourceReference, revision: 'A'.repeat(40) }]
      }).success
    ).toBe(false)
    expect(
      publishedSourceLockSchema.safeParse({
        ...sourceLock,
        sources: [{ ...sourceReference, revision: `${'a'.repeat(40)}\n` }]
      }).success
    ).toBe(false)
    expect(
      publishedSourceLockSchema.safeParse({
        ...sourceLock,
        sources: [
          {
            ...sourceReference,
            files: [{ path: 'src/index.ts', sha256: `${'b'.repeat(64)}\n` }]
          }
        ]
      }).success
    ).toBe(false)
  })

  it.each([
    '/etc/passwd',
    '../secrets.json',
    'src/../../secrets.json',
    'C:/private/file.ts',
    'https://example.test/file.ts',
    'src\\module.ts',
    'src//module.ts',
    'src/%2e%2e/private.ts',
    'src/module.ts?download=1'
  ])('rejects unsafe source path %s', (path) => {
    expect(
      publishedSourceLockSchema.safeParse({
        ...sourceLock,
        sources: [
          {
            ...sourceReference,
            files: [{ path, sha256: 'b'.repeat(64) }]
          }
        ]
      }).success
    ).toBe(false)
  })

  it('rejects unknown properties and duplicate source or file identities', () => {
    expect(publishedSourceLockSchema.safeParse({ ...sourceLock, userId: 'untrusted' }).success).toBe(false)
    expect(
      publishedSourceLockSchema.safeParse({
        ...sourceLock,
        sources: [sourceReference, { ...sourceReference, revision: 'd'.repeat(40) }]
      }).success
    ).toBe(false)
    expect(
      publishedSourceLockSchema.safeParse({
        ...sourceLock,
        sources: [
          {
            ...sourceReference,
            files: [sourceFile, sourceFile]
          }
        ]
      }).success
    ).toBe(false)
  })

  it('normalizes source and file ordering deterministically without mutating input', () => {
    const input: PublishedSourceLock = {
      schemaVersion: 1,
      sources: [
        { sourceId: 'z-source', revision: 'd'.repeat(40), files: [{ path: 'z.ts', sha256: 'e'.repeat(64) }] },
        {
          sourceId: 'a-source',
          revision: 'f'.repeat(40),
          files: [
            { path: 'zeta.ts', sha256: '1'.repeat(64) },
            { path: 'alpha.ts', sha256: '2'.repeat(64) }
          ]
        }
      ]
    }
    const original = structuredClone(input)
    expect(publishedSourceLockSchema.parse(input)).toEqual(input)
    const normalized = normalizePublishedSourceLock(input)

    expect(normalized.sources.map((source) => source.sourceId)).toEqual(['a-source', 'z-source'])
    expect(normalized.sources.map((source) => source.files.map((file) => file.path))).toEqual([['alpha.ts', 'zeta.ts'], ['z.ts']])
    expect(JSON.stringify(normalized)).toBe(JSON.stringify(normalizePublishedSourceLock(normalized)))
    expect(input).toEqual(original)
  })
})
