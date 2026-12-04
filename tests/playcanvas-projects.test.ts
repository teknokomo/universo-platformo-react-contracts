import { describe, expect, it } from 'vitest'
import {
  PLAYCANVAS_EDITOR_PACKAGE_NAME,
  PLAYCANVAS_PROJECT_FILE_ROOT,
  isBoundedPlayCanvasProjectJsonValue,
  isPortablePlayCanvasRuntimeDataUrl,
  isPortablePlayCanvasScriptDataUrl,
  playCanvasProjectMetadataSchema,
  playCanvasProjectSchema,
  playCanvasProjectSnapshotSectionSchema,
  playCanvasRuntimeManifestSchema,
  playCanvasSourceFileSchema
} from '../src/playcanvas/projects/index.js'
import type { VersionedLocalizedContent } from '../src/playcanvas/projects/index.js'

const projectId = '01900000-0000-7000-8000-000000000001'
const timestamp = '2026-11-27T00:00:00.000Z'

const localized = (content: string): VersionedLocalizedContent<string> => ({
  _schema: '1',
  _primary: 'en',
  locales: {
    en: { content, version: 1, isActive: true, createdAt: timestamp, updatedAt: timestamp }
  }
})

const project = {
  schemaVersion: '1',
  id: projectId,
  codename: localized('demo'),
  displayName: localized('Demo'),
  packageRef: {
    packageName: PLAYCANVAS_EDITOR_PACKAGE_NAME,
    version: '2.30.4',
    compatibilityStatus: 'compatible'
  },
  settings: {},
  publicationConfig: {}
}

describe('PlayCanvas project contracts', () => {
  it('validates a neutral project and rejects invalid identifiers', () => {
    expect(playCanvasProjectSchema.safeParse(project).success).toBe(true)
    expect(playCanvasProjectSchema.safeParse({ ...project, id: 'not-a-uuid' }).success).toBe(false)
    expect(playCanvasProjectSchema.safeParse({ ...project, codename: localized('   ') }).success).toBe(false)
  })

  it('validates runtime manifests without product-specific fields', () => {
    const manifest = {
      schemaVersion: '1',
      projectId,
      checksum: 'a'.repeat(64),
      assets: [{ id: 'asset-1', type: 'script', name: 'Control' }],
      scripts: [
        {
          id: 'script-1',
          scriptName: 'control',
          scriptKind: 'esm',
          artifactHash: 'b'.repeat(64),
          attributes: { speed: 1 }
        }
      ],
      metadata: { provenance: 'fixture' }
    }

    expect(playCanvasRuntimeManifestSchema.parse(manifest)).toEqual(manifest)
    expect(playCanvasRuntimeManifestSchema.safeParse({ ...manifest, schemaVersion: '2' }).success).toBe(false)
  })

  it('enforces the sourcefile namespace and JavaScript MIME type', () => {
    const sourceFile = {
      id: projectId,
      projectId,
      stableSourceFileId: 'control',
      name: 'control.mjs',
      virtualPath: ['sourcefiles'],
      file: {
        provider: 'local',
        root: PLAYCANVAS_PROJECT_FILE_ROOT,
        path: 'playcanvas-projects/sourcefiles/control.mjs',
        mime: 'text/javascript'
      },
      scriptKind: 'esm',
      parsedAttributes: {},
      parseStatus: 'ready',
      publish: true
    }

    expect(playCanvasSourceFileSchema.safeParse(sourceFile).success).toBe(true)
    expect(
      playCanvasSourceFileSchema.safeParse({
        ...sourceFile,
        file: { ...sourceFile.file, path: 'playcanvas-projects/assets/control.mjs' }
      }).success
    ).toBe(false)
    expect(
      playCanvasSourceFileSchema.safeParse({
        ...sourceFile,
        file: { ...sourceFile.file, mime: 'application/json' }
      }).success
    ).toBe(false)
  })

  it('accepts an empty neutral snapshot section', () => {
    const snapshot = {
      schemaVersion: 1,
      projects: [],
      scenes: [],
      assets: [],
      scriptAssets: [],
      sceneScriptBindings: [],
      generatedArtifacts: []
    }

    expect(playCanvasProjectSnapshotSectionSchema.parse(snapshot)).toEqual(snapshot)
  })
})

describe('PlayCanvas bounded JSON and data URLs', () => {
  it('rejects prototype-pollution keys, cycles and non-finite numbers', () => {
    const malicious = JSON.parse('{"__proto__":{"polluted":true}}') as unknown
    expect(playCanvasProjectMetadataSchema.safeParse(malicious).success).toBe(false)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()

    const cyclic: Record<string, unknown> = {}
    cyclic.self = cyclic
    expect(isBoundedPlayCanvasProjectJsonValue(cyclic)).toBe(false)
    expect(isBoundedPlayCanvasProjectJsonValue({ value: Number.POSITIVE_INFINITY })).toBe(false)
    expect(isBoundedPlayCanvasProjectJsonValue({ value: 'valid' })).toBe(true)
  })

  it('accepts bounded portable data URLs and rejects remote or non-script URLs', () => {
    const scriptUrl = 'data:text/javascript;base64,YWxldnQ='
    expect(isPortablePlayCanvasRuntimeDataUrl(scriptUrl)).toBe(true)
    expect(isPortablePlayCanvasScriptDataUrl(scriptUrl)).toBe(true)
    expect(isPortablePlayCanvasScriptDataUrl('data:application/json;base64,e30=')).toBe(false)
    expect(isPortablePlayCanvasRuntimeDataUrl('https://example.com/script.mjs')).toBe(false)
    expect(isPortablePlayCanvasRuntimeDataUrl('data:text/plain;base64,')).toBe(false)
  })
})
