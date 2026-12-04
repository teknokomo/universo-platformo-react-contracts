import type { ModuleContext } from './types.js'

export abstract class ExtensionModule<Context extends ModuleContext = ModuleContext> {
  declare ctx: Context
}
