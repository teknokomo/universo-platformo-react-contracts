import type { PublishedMetahubSourceLockShape } from './source-lock-types.js';
export interface PublishedMetahubSourceGraphIssue {
    readonly path: Array<string | number>;
    readonly message: string;
}
/** Collects cross-source lock issues shared by publication, authoring, and archive schemas. */
export declare const getPublishedMetahubSourceGraphIssues: (sources: readonly PublishedMetahubSourceLockShape[], rootSourceIds?: readonly string[]) => PublishedMetahubSourceGraphIssue[];
