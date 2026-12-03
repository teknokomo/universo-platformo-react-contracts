const assert = require('node:assert/strict')
const test = require('node:test')
const { assertSbomComponentGraphMatches, normalizeSbomComponents } = require('./sbomComponentGraph.cjs')

const component = (name, version, metadata = {}) => ({
  name,
  version,
  purl: `pkg:npm/${name}@${version}`,
  'bom-ref': `pkg:npm/${name}@${version}`,
  ...metadata
})

test('normalization ignores input order when package names repeat', () => {
  const components = [component('eslint', '8.57.1'), component('eslint', '9.0.0'), component('typescript', '5.9.3')]
  const reversed = [...components].reverse()

  assert.equal(normalizeSbomComponents(components), normalizeSbomComponents(reversed))
  assertSbomComponentGraphMatches({ components }, { components: reversed })
})

test('comparison detects component metadata and membership changes', () => {
  const baseline = { components: [component('zod', '4.6.7', { scope: 'required' })] }

  assert.throws(
    () => assertSbomComponentGraphMatches(baseline, { components: [component('zod', '4.6.7', { scope: 'excluded' })] }),
    /drifted from the committed artifact/u
  )
  assert.throws(() => assertSbomComponentGraphMatches(baseline, { components: [] }), /drifted from the committed artifact/u)
})

test('normalization rejects missing and duplicate component identities', () => {
  assert.throws(() => normalizeSbomComponents([{ version: '1.0.0' }]), /missing a stable identity/u)
  assert.throws(
    () => normalizeSbomComponents([component('zod', '4.6.7'), component('zod-copy', '4.6.7', { 'bom-ref': 'pkg:npm/zod@4.6.7' })]),
    /Duplicate SBOM component identity/u
  )
})
