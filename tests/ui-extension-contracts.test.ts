import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  UI_EXTENSION_HOST_SERVICES,
  rendererMetadataSchema,
  uiExtensionManifestSchema,
  type UiExtensionRuntimeContext,
  type RendererMetadata,
  type UiExtensionManifest
} from '@teknokomo/platformo-react-contracts'
import type { PlayCanvasRingoClient } from '@teknokomo/platformo-react-contracts/playcanvas/ringo'

const renderer: RendererMetadata = {
  rendererKey: 'primary',
  label: { defaultValue: 'Primary renderer', localized: { en: 'Primary renderer', ru: 'Основной renderer' } },
  compatibility: { hostContractVersion: 3, browserAdapterAbiVersion: 3 }
}

const manifest: UiExtensionManifest = {
  schemaVersion: 1,
  renderer,
  extensions: [
    {
      moduleId: 'inventory-panel',
      label: { defaultValue: 'Inventory', localized: { en: 'Inventory', ru: 'Инвентарь' } },
      slots: ['panel', 'toolbar'],
      capabilities: ['actions', 'forms'],
      optionalHostServices: ['ringo.messaging.v2']
    }
  ]
}

describe('renderer and UI extension contracts', () => {
  it('parses neutral renderer and extension metadata from public root exports', () => {
    expect(rendererMetadataSchema.parse(renderer)).toEqual(renderer)
    expect(uiExtensionManifestSchema.parse(manifest)).toEqual(manifest)
    expectTypeOf<UiExtensionManifest['renderer']>().toEqualTypeOf<RendererMetadata>()
    expect(UI_EXTENSION_HOST_SERVICES).toEqual(['ringo.messaging.v1', 'ringo.messaging.v2'])
    expectTypeOf<UiExtensionRuntimeContext['ringo']>().toEqualTypeOf<PlayCanvasRingoClient | undefined>()
  })

  it('rejects unknown capabilities, slots, and unsafe module identifiers', () => {
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        extensions: [{ ...manifest.extensions[0], capabilities: ['database.write'] }]
      }).success
    ).toBe(false)
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        extensions: [{ ...manifest.extensions[0], slots: ['unknown-slot'] }]
      }).success
    ).toBe(false)
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        extensions: [{ ...manifest.extensions[0], moduleId: '../runtime/entry' }]
      }).success
    ).toBe(false)
    expect(rendererMetadataSchema.safeParse({ ...renderer, rendererKey: 'primary\n' }).success).toBe(false)
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        extensions: [{ ...manifest.extensions[0], moduleId: 'inventory-panel\n' }]
      }).success
    ).toBe(false)
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        extensions: [{ ...manifest.extensions[0], optionalHostServices: ['unknown.service'] }]
      }).success
    ).toBe(false)
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        extensions: [{ ...manifest.extensions[0], optionalHostServices: ['ringo.messaging.v2', 'ringo.messaging.v2'] }]
      }).success
    ).toBe(false)
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        renderer: {
          ...renderer,
          label: { ...renderer.label, localized: { 'en\n': 'Primary renderer' } }
        }
      }).success
    ).toBe(false)
  })

  it('continues to parse version 1 declarations while new declarations can request version 2', () => {
    const versionOneManifest: UiExtensionManifest = {
      ...manifest,
      extensions: [{ ...manifest.extensions[0]!, optionalHostServices: ['ringo.messaging.v1'] }]
    }

    expect(uiExtensionManifestSchema.parse(versionOneManifest)).toEqual(versionOneManifest)
    expect(uiExtensionManifestSchema.parse(manifest).extensions[0]?.optionalHostServices).toEqual(['ringo.messaging.v2'])
  })

  it('rejects unknown fields that could imply authority or executable paths', () => {
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        userId: 'browser-supplied-user',
        workspaceId: 'browser-supplied-workspace'
      }).success
    ).toBe(false)
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        extensions: [{ ...manifest.extensions[0], entrypoint: '../../untrusted.js' }]
      }).success
    ).toBe(false)
    expect(
      rendererMetadataSchema.safeParse({
        ...renderer,
        permissions: ['admin']
      }).success
    ).toBe(false)
  })

  it('requires positive compatibility versions and unique extension declarations', () => {
    expect(
      rendererMetadataSchema.safeParse({
        ...renderer,
        compatibility: { hostContractVersion: 0, browserAdapterAbiVersion: 3 }
      }).success
    ).toBe(false)
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        extensions: [manifest.extensions[0], manifest.extensions[0]]
      }).success
    ).toBe(false)
    expect(
      uiExtensionManifestSchema.safeParse({
        ...manifest,
        extensions: [{ ...manifest.extensions[0], slots: ['panel', 'panel'] }]
      }).success
    ).toBe(false)
  })
})
