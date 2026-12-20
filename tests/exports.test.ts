import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const packageName = '@teknokomo/platformo-react-contracts'
const require = createRequire(import.meta.url)
const root = fileURLToPath(new URL('../', import.meta.url))
const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  name: string
  version: string
  private: boolean
  license: string
  scripts: Record<string, string>
  dependencies: Record<string, string>
  exports: Record<string, unknown>
}

describe('consumer package exports', () => {
  it('declares the approved package identity and no install lifecycle scripts', () => {
    expect(packageJson.name).toBe(packageName)
    expect(packageJson.version).toBe('0.1.0')
    expect(packageJson.private).toBe(true)
    expect(packageJson.license).toBe('SEE LICENSE IN LICENSE.md')
    expect(packageJson.dependencies.zod).toBe('4.6.7')
    expect(packageJson.scripts).not.toHaveProperty('prepare')
    expect(packageJson.scripts).not.toHaveProperty('preinstall')
    expect(packageJson.scripts).not.toHaveProperty('postinstall')
    expect(JSON.stringify(packageJson)).not.toMatch(/workspace:|catalog:/)
  })

  it('points every conditional export at committed build output', () => {
    for (const [subpath, conditions] of Object.entries(packageJson.exports)) {
      if (subpath === './package.json') continue
      expect(conditions, subpath).toMatchObject({ types: expect.any(String), import: expect.any(String), require: expect.any(String) })
      for (const target of Object.values(conditions as Record<string, string>)) {
        if (!target.includes('*')) {
          expect(existsSync(new URL(target.replace(/^\.\//, ''), `file://${root}`)), `${subpath}: ${target}`).toBe(true)
        }
      }
    }
  })

  it('loads the root and neutral subpaths through CommonJS', () => {
    const rootExports = require(packageName) as Record<string, unknown>
    const hostExports = require(`${packageName}/playcanvas/host`) as Record<string, unknown>
    expect(rootExports.playCanvasProjectSchema).toBeTypeOf('object')
    expect(rootExports.playCanvasRingoProviderSchema).toBeTypeOf('object')
    expect(rootExports.playCanvasBrowserAdapterDescriptorSchema).toBe(hostExports.playCanvasBrowserAdapterDescriptorSchema)
    expect(rootExports.AtServer).toBeTypeOf('function')
    expect(rootExports.PLAYCANVAS_PROJECT_SCHEMA_VERSION).toBe('1')
    expect(rootExports).not.toHaveProperty('mmoommRuntimeSceneSchema')
    expect(rootExports).not.toHaveProperty('FlightControlRuntimeApi')

    expect(require(`${packageName}/playcanvas/projects`).playCanvasRuntimeManifestSchema).toBeTypeOf('object')
    expect(require(`${packageName}/playcanvas/ringo`).PLAYCANVAS_RINGO_HOST_SERVICE).toBe('ringo.messaging.v2')
    expect(require(`${packageName}/extensions`).UI_EXTENSION_HOST_SERVICES).toEqual(['ringo.messaging.v1', 'ringo.messaging.v2'])
    expect(require(`${packageName}/authoring`).metahubSourceRelationshipSchema).toBeTypeOf('object')
    expect(require(`${packageName}/extension-sdk`).EXTENSION_SDK_API_VERSION).toBe('0.1.0')
    expect(require(`${packageName}/extension-sdk/decorators`).AtClient).toBeTypeOf('function')
    expect(require(`${packageName}/extension-sdk/apis/http`)).toEqual({})
    expect(require(`${packageName}/modules/compilation`).MODULE_ROLES).toEqual(['module', 'lifecycle', 'widget', 'library'])
    expect(require(`${packageName}/publication`).publicationCompositionLockSchema).toBeTypeOf('object')
    const archiveExports = require(`${packageName}/archive`) as Record<string, unknown>
    expect(archiveExports.suiteArchiveManifestSchema).toBeTypeOf('object')
    expect(archiveExports.suiteDataTransferManifestSchema).toBeTypeOf('object')
    expect(archiveExports.suiteDataTransferPackageSchema).toBeTypeOf('object')
    expect(archiveExports.validateSuiteDataTransferPackageBindings).toBeTypeOf('function')
    expect(archiveExports.suiteDataTransferRecordShapeSchema).toBeTypeOf('object')
    expect(archiveExports.validateSuiteDataTransferRecords).toBeTypeOf('function')
    expect(hostExports.PLAYCANVAS_HOST_CONTRACT_VERSION).toBe(3)
    expect(hostExports.BROWSER_ADAPTER_ABI_VERSION).toBe(3)
    expect(hostExports.playCanvasBrowserAdapterDescriptorSchema).toBeTypeOf('object')
    expect(require(`${packageName}/database`)).toEqual({})
  })

  it('loads the root and neutral subpaths through ESM', () => {
    const source = `
            const root = await import('${packageName}')
            const projects = await import('${packageName}/playcanvas/projects')
            const ringo = await import('${packageName}/playcanvas/ringo')
            const extensions = await import('${packageName}/extensions')
            const authoring = await import('${packageName}/authoring')
            const sdk = await import('${packageName}/extension-sdk')
            const decorators = await import('${packageName}/extension-sdk/decorators')
            const http = await import('${packageName}/extension-sdk/apis/http')
            const compilation = await import('${packageName}/modules/compilation')
            const publication = await import('${packageName}/publication')
            const archive = await import('${packageName}/archive')
            const host = await import('${packageName}/playcanvas/host')
            if (root.playCanvasProjectSchema !== projects.playCanvasProjectSchema) throw new Error('root/project export mismatch')
            if (root.playCanvasRingoProviderSchema !== ringo.playCanvasRingoProviderSchema) throw new Error('root/Ringo export mismatch')
            if (root.playCanvasBrowserAdapterDescriptorSchema !== host.playCanvasBrowserAdapterDescriptorSchema) throw new Error('root/host schema export mismatch')
            if (sdk.EXTENSION_SDK_API_VERSION !== '0.1.0') throw new Error('SDK version mismatch')
            if (decorators.AtClient.length !== 0 || Object.keys(http).length !== 0) throw new Error('SDK subpath mismatch')
            if (compilation.MODULE_ROLES.length !== 4) throw new Error('compilation constants missing')
            if (typeof publication.normalizePublicationCompositionLock !== 'function') throw new Error('publication composition contract missing')
            if (typeof archive.suiteArchiveManifestSchema.parse !== 'function') throw new Error('suite archive manifest contract missing')
            if (typeof archive.suiteDataTransferManifestSchema.parse !== 'function') throw new Error('suite data-transfer manifest contract missing')
            if (typeof archive.suiteDataTransferPackageSchema.parse !== 'function') throw new Error('suite data-transfer package contract missing')
            if (typeof archive.validateSuiteDataTransferPackageBindings !== 'function') throw new Error('suite data-transfer binding validator missing')
            if (!extensions.UI_EXTENSION_HOST_SERVICES.includes('ringo.messaging.v1') || !extensions.UI_EXTENSION_HOST_SERVICES.includes('ringo.messaging.v2')) throw new Error('optional Ringo host services missing')
            if (typeof authoring.metahubSourceRelationshipSchema.parse !== 'function') throw new Error('authoring source semantics missing')
            if (host.PLAYCANVAS_HOST_CONTRACT_VERSION !== 3) throw new Error('host contract version mismatch')
            if (host.BROWSER_ADAPTER_ABI_VERSION !== 3) throw new Error('browser adapter ABI version missing')
            if (typeof host.playCanvasBrowserAdapterDescriptorSchema.parse !== 'function') throw new Error('browser adapter schema missing')
            if ('mmoommRuntimeSceneSchema' in root) throw new Error('product-specific export leaked')
        `
    const output = execFileSync(process.execPath, ['--input-type=module', '--eval', source], { cwd: root, encoding: 'utf8' })
    expect(output).toBe('')
  })
})
