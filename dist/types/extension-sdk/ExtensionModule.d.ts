import type { ModuleContext } from './types.js';
export declare abstract class ExtensionModule<Context extends ModuleContext = ModuleContext> {
    ctx: Context;
}
