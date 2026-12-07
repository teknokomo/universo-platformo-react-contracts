import { describe, expect, it } from 'vitest'
import {
  createDomainObjectsParamsSchema,
  createDomainObjectsStepSchema,
  DOMAIN_GENERATOR_STEP_TYPES,
  domainObjectDefinitionSchema,
  domainObjectRowReferenceSchema,
  resolveDomainSeedRowData,
  seedDomainRowsParamsSchema,
  seedDomainRowsStepSchema,
  validateDomainGeneratorStepOrder
} from '../src/authoring/generator.js'

const worldObject = {
  codename: 'FlightWorld',
  name: { en: 'Flight World', ru: 'Мир полётов' },
  components: [
    { codename: 'Gravity', dataType: 'NUMBER', scale: 2, required: true },
    { codename: 'Home', dataType: 'REF', ref: { kind: 'object', codename: 'FlightWorld' } },
    { codename: 'Status', dataType: 'REF', ref: { kind: 'enumeration', codename: 'FlightStatus' } }
  ]
} as const

const earlierHomeRow = {
  objectCodename: 'FlightWorld',
  key: 'home',
  data: { name: 'Home', nested: [{ enabled: true }] }
}

const rowUuid = '018f12ab-1234-7abc-9abc-1234567890ab'

describe('strict generic generator contracts', () => {
  it('defines the two canonical domain authoring steps', () => {
    expect(DOMAIN_GENERATOR_STEP_TYPES).toEqual(['createDomainObjects', 'seedDomainRows'])

    expect(
      createDomainObjectsStepSchema.parse({
        id: 'createDomainObjects',
        type: 'createDomainObjects',
        dependsOn: ['createObjectCollections'],
        params: { objects: [worldObject] }
      }).params.objects[0]?.codename
    ).toBe('FlightWorld')

    expect(
      seedDomainRowsStepSchema.parse({
        id: 'seedDomainRows',
        type: 'seedDomainRows',
        dependsOn: ['createDomainObjects'],
        params: { rows: [earlierHomeRow] }
      }).params.rows
    ).toHaveLength(1)
  })

  it('accepts bounded object definitions and typed object or enumeration components', () => {
    expect(domainObjectDefinitionSchema.parse(worldObject)).toMatchObject({
      codename: 'FlightWorld',
      components: [
        { codename: 'Gravity', dataType: 'NUMBER', scale: 2 },
        { codename: 'Home', dataType: 'REF', ref: { kind: 'object', codename: 'FlightWorld' } },
        { codename: 'Status', dataType: 'REF', ref: { kind: 'enumeration', codename: 'FlightStatus' } }
      ]
    })
    expect(() => domainObjectDefinitionSchema.parse({ ...worldObject, unknown: true })).toThrow()
    expect(() => createDomainObjectsParamsSchema.parse({ objects: [worldObject, worldObject] })).toThrow(/unique/u)
    expect(() =>
      domainObjectDefinitionSchema.parse({
        ...worldObject,
        components: [worldObject.components[0], worldObject.components[0]]
      })
    ).toThrow(/unique/u)
  })

  it('rejects malformed component definitions and invalid field combinations', () => {
    expect(() =>
      domainObjectDefinitionSchema.parse({
        ...worldObject,
        components: [{ codename: 'Target', dataType: 'REF' }]
      })
    ).toThrow(/require/u)
    expect(() =>
      domainObjectDefinitionSchema.parse({
        ...worldObject,
        components: [{ codename: 'Target', dataType: 'STRING', ref: { kind: 'object', codename: 'FlightWorld' } }]
      })
    ).toThrow(/Only REF/u)
    expect(() =>
      domainObjectDefinitionSchema.parse({
        ...worldObject,
        components: [{ codename: 'Text', dataType: 'STRING', scale: 2 }]
      })
    ).toThrow(/only valid/u)
    expect(() =>
      domainObjectDefinitionSchema.parse({
        ...worldObject,
        components: [{ codename: 'Text', dataType: 'STRING', nullable: true }]
      })
    ).toThrow()
    expect(() =>
      domainObjectDefinitionSchema.parse({
        ...worldObject,
        name: { en: 'Flight World', ru: 'Мир', fr: 'Monde' }
      })
    ).toThrow()
  })

  it('requires exact typed reference leaves and resolves nested references to UUID v7', () => {
    const params = seedDomainRowsParamsSchema.parse({
      rows: [
        earlierHomeRow,
        {
          objectCodename: 'FlightWorld',
          key: 'departure',
          data: {
            route: {
              stops: [{ world: { $objectRef: { objectCodename: 'FlightWorld', key: 'home' } } }]
            }
          }
        }
      ]
    })
    const resolved = resolveDomainSeedRowData(params.rows[1]?.data, (objectCodename, key) =>
      objectCodename === 'FlightWorld' && key === 'home' ? rowUuid : undefined
    )

    expect(resolved).toEqual({ route: { stops: [{ world: rowUuid }] } })
    expect(() =>
      domainObjectRowReferenceSchema.parse({ $objectRef: { objectCodename: 'FlightWorld', key: 'home' }, extra: true })
    ).toThrow()
    expect(() =>
      domainObjectRowReferenceSchema.parse({ $objectRef: { objectCodename: 'FlightWorld', key: 'home', id: rowUuid } })
    ).toThrow()
    expect(() =>
      resolveDomainSeedRowData({ world: { $objectRef: { objectCodename: 'FlightWorld', key: 'home' } } }, () => undefined)
    ).toThrow(/No earlier seed row/u)
    expect(() =>
      resolveDomainSeedRowData({ world: { $objectRef: { objectCodename: 'FlightWorld', key: 'home' } } }, () => 'not-a-uuid')
    ).toThrow(/UUID v7/u)
  })

  it('rejects duplicate keys per object, self references, forward references, and unknown row fields', () => {
    expect(() => seedDomainRowsParamsSchema.parse({ rows: [earlierHomeRow, earlierHomeRow] })).toThrow(/unique/u)
    expect(() =>
      seedDomainRowsParamsSchema.parse({
        rows: [
          {
            objectCodename: 'FlightWorld',
            key: 'before-home',
            data: { world: { $objectRef: { objectCodename: 'FlightWorld', key: 'home' } } }
          },
          earlierHomeRow
        ]
      })
    ).toThrow(/earlier seed row/u)
    expect(() =>
      seedDomainRowsParamsSchema.parse({
        rows: [
          { objectCodename: 'FlightWorld', key: 'self', data: { world: { $objectRef: { objectCodename: 'FlightWorld', key: 'self' } } } }
        ]
      })
    ).toThrow(/earlier seed row/u)
    expect(() => seedDomainRowsParamsSchema.parse({ rows: [{ ...earlierHomeRow, id: rowUuid }] })).toThrow()
    expect(() =>
      seedDomainRowsParamsSchema.parse({
        rows: [earlierHomeRow, { objectCodename: 'FlightWorld', key: 'departure', data: { world: { $objectRef: 'home' } } }]
      })
    ).toThrow(/object target/u)

    expect(
      seedDomainRowsParamsSchema.parse({
        rows: [earlierHomeRow, { objectCodename: 'OtherWorld', key: 'home', data: {} }]
      }).rows
    ).toHaveLength(2)
  })

  it('rejects unsafe, accessor-backed, cyclic, oversized, and non-finite row data', () => {
    const unsafe = Object.create(null) as Record<string, unknown>
    Object.defineProperty(unsafe, '__proto__', { value: 'unsafe', enumerable: true })

    let getterCalled = false
    const accessor = Object.defineProperty({}, 'value', {
      enumerable: true,
      get() {
        getterCalled = true
        return 1
      }
    })
    const accessorReference = Object.defineProperty({}, '$objectRef', {
      enumerable: true,
      get() {
        getterCalled = true
        return { objectCodename: 'FlightWorld', key: 'home' }
      }
    })
    const hiddenReferenceField = { $objectRef: { objectCodename: 'FlightWorld', key: 'home' } }
    Object.defineProperty(hiddenReferenceField, 'extra', { value: true, enumerable: false })
    const hiddenTargetField = { objectCodename: 'FlightWorld', key: 'home' }
    Object.defineProperty(hiddenTargetField, 'extra', { value: true, enumerable: false })
    const cyclic: Record<string, unknown> = {}
    cyclic.self = cyclic

    expect(() => seedDomainRowsParamsSchema.parse({ rows: [{ ...earlierHomeRow, data: unsafe }] })).toThrow(/unsafe keys/u)
    expect(() => seedDomainRowsParamsSchema.parse({ rows: [{ ...earlierHomeRow, data: accessor }] })).toThrow(/data properties/u)
    expect(getterCalled).toBe(false)
    expect(() => seedDomainRowsParamsSchema.parse({ rows: [{ ...earlierHomeRow, data: { world: accessorReference } }] })).toThrow(
      /enumerable data properties/u
    )
    expect(() => seedDomainRowsParamsSchema.parse({ rows: [{ ...earlierHomeRow, data: { world: hiddenReferenceField } }] })).toThrow(
      /only a valid \$objectRef target/u
    )
    expect(() =>
      seedDomainRowsParamsSchema.parse({
        rows: [{ ...earlierHomeRow, data: { world: { $objectRef: hiddenTargetField } } }]
      })
    ).toThrow(/only objectCodename and key/u)
    expect(getterCalled).toBe(false)
    expect(() => seedDomainRowsParamsSchema.parse({ rows: [{ ...earlierHomeRow, data: cyclic }] })).toThrow(/nesting depth/u)
    expect(() => seedDomainRowsParamsSchema.parse({ rows: [{ ...earlierHomeRow, data: { value: Number.POSITIVE_INFINITY } }] })).toThrow(
      /finite/u
    )
    expect(() => seedDomainRowsParamsSchema.parse({ rows: [{ ...earlierHomeRow, data: { text: 'x'.repeat(8_193) } }] })).toThrow(
      /maximum length/u
    )
  })

  it('checks canonical ordering around object collections, dependent steps, rows, and publication', () => {
    expect(() =>
      validateDomainGeneratorStepOrder([
        { type: 'createObjectCollections' },
        { type: 'createDomainObjects' },
        { type: 'authorRuntime', dependsOn: ['createDomainObjects'] },
        { type: 'seedDomainRows' },
        { type: 'publishProjects' }
      ])
    ).not.toThrow()

    expect(() => validateDomainGeneratorStepOrder([{ type: 'createDomainObjects' }, { type: 'createObjectCollections' }])).toThrow(
      /follow createObjectCollections/u
    )
    expect(() =>
      validateDomainGeneratorStepOrder([{ type: 'createObjectCollections' }, { type: 'seedDomainRows' }, { type: 'createDomainObjects' }])
    ).toThrow(/follow createDomainObjects/u)
    expect(() =>
      validateDomainGeneratorStepOrder([
        { type: 'createObjectCollections' },
        { type: 'createDomainObjects' },
        { type: 'publishProjects' },
        { type: 'seedDomainRows' }
      ])
    ).toThrow(/precede publication/u)
    expect(() =>
      validateDomainGeneratorStepOrder([
        { type: 'createObjectCollections' },
        { type: 'authorRuntime', dependsOn: ['createDomainObjects'] },
        { type: 'createDomainObjects' },
        { type: 'seedDomainRows' },
        { type: 'publishProjects' }
      ])
    ).toThrow(/depending on createDomainObjects/u)
    expect(() =>
      validateDomainGeneratorStepOrder([
        { type: 'createObjectCollections' },
        { type: 'createDomainObjects' },
        { type: 'authorRuntime', dependsOn: ['createDomainObjects'] }
      ])
    ).toThrow(/must include/u)
  })
})
