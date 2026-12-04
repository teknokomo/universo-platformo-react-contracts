import type { ModuleAttachmentKind } from '../../modules/compilation.js';
export interface AttachedEntityRef {
    kind: ModuleAttachmentKind;
    id: string | null;
}
export interface ExtensionMetadataApi {
    getAttachedEntity(): Promise<AttachedEntityRef>;
    getByCodename(kind: ModuleAttachmentKind, codename: string): Promise<unknown | null>;
}
