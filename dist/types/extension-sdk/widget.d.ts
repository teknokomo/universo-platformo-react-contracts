import type { ModuleAttachmentKind } from '../modules/compilation.js';
import type { ExecutionTarget } from './types.js';
export interface WidgetExtensionConfig {
    attachedToKind?: ModuleAttachmentKind;
    attachedToId?: string | null;
    moduleCodename?: string;
    mountMethodName?: string;
    submitMethodName?: string;
    executionTarget?: ExecutionTarget;
}
export interface WidgetExtension<MountResult = unknown, SubmitPayload = unknown, SubmitResult = unknown> {
    mount?(locale?: string): Promise<MountResult> | MountResult;
    submit?(payload: SubmitPayload): Promise<SubmitResult> | SubmitResult;
}
