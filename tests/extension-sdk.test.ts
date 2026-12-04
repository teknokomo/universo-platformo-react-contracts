import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  AtClient,
  AtServer,
  AtServerAndClient,
  EXTENSION_SDK_API_VERSION,
  ExtensionModule,
  OnEvent,
  SharedLibraryModule
} from '../src/extension-sdk/index.js'
import type { ExtensionRecordApi, ModuleContext, WidgetExtension } from '../src/extension-sdk/index.js'

class ExampleModule extends ExtensionModule<ModuleContext> {}
class ExampleLibrary extends SharedLibraryModule {}

describe('extension SDK authoring surface', () => {
  it('exposes the supported API version and no-op decorators', () => {
    expect(EXTENSION_SDK_API_VERSION).toBe('0.1.0')
    expect(AtServer()()).toBeUndefined()
    expect(AtClient()()).toBeUndefined()
    expect(AtServerAndClient()()).toBeUndefined()
    expect(OnEvent('afterCreate')()).toBeUndefined()
  })

  it('provides module and shared-library base classes', () => {
    expect(new ExampleModule()).toBeInstanceOf(ExtensionModule)
    expect(new ExampleLibrary()).toBeInstanceOf(SharedLibraryModule)
  })

  it('keeps record and widget APIs structurally typed', () => {
    const widget: WidgetExtension<{ mounted: true }, { value: string }, { saved: true }> = {}
    expectTypeOf<ModuleContext['records']>().toEqualTypeOf<ExtensionRecordApi>()
    expectTypeOf(widget).toMatchTypeOf<WidgetExtension<unknown, unknown, unknown>>()
  })
})
