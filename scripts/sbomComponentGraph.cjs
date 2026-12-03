const normalizeSbomComponents = (components) => {
  if (!Array.isArray(components)) {
    throw new Error('SBOM components must be an array')
  }

  const identities = new Set()
  const entries = components.map((component) => {
    if (typeof component !== 'object' || component === null || Array.isArray(component)) {
      throw new Error('SBOM components must be objects')
    }

    const identity = component['bom-ref'] || component.purl || component.ref || component.name
    if (typeof identity !== 'string' || identity.trim().length === 0) {
      throw new Error('SBOM component is missing a stable identity')
    }
    if (identities.has(identity)) {
      throw new Error(`Duplicate SBOM component identity: ${identity}`)
    }
    identities.add(identity)

    return { identity, component }
  })

  entries.sort((left, right) => left.identity.localeCompare(right.identity))
  return JSON.stringify(entries.map(({ component }) => component))
}

const assertSbomComponentGraphMatches = (current, committed) => {
  const currentComponents = normalizeSbomComponents(current?.components)
  const committedComponents = normalizeSbomComponents(committed?.components)
  if (currentComponents !== committedComponents) {
    throw new Error('SBOM component graph drifted from the committed artifact')
  }
}

module.exports = { assertSbomComponentGraphMatches, normalizeSbomComponents }
