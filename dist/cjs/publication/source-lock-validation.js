"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublishedMetahubSourceGraphIssues = void 0;
/** Collects cross-source lock issues shared by publication, authoring, and archive schemas. */
const getPublishedMetahubSourceGraphIssues = (sources, rootSourceIds) => {
    const issues = [];
    const sourceIndexes = new Map();
    const sourcesById = new Map();
    const namespaces = new Set();
    const publicationIds = new Set();
    const sourceMetahubIds = new Set();
    sources.forEach((source, index) => {
        if (sourceIndexes.has(source.sourceId)) {
            issues.push({ path: ['sources', index, 'sourceId'], message: 'Source IDs must be unique within a source graph' });
        }
        else {
            sourceIndexes.set(source.sourceId, index);
            sourcesById.set(source.sourceId, source);
        }
        if (namespaces.has(source.namespace)) {
            issues.push({ path: ['sources', index, 'namespace'], message: 'Source namespaces must be unique within a source graph' });
        }
        namespaces.add(source.namespace);
        if (publicationIds.has(source.publicationId)) {
            issues.push({ path: ['sources', index, 'publicationId'], message: 'Publication IDs must be unique within a source graph' });
        }
        publicationIds.add(source.publicationId);
        if (sourceMetahubIds.has(source.sourceMetahubId)) {
            issues.push({ path: ['sources', index, 'sourceMetahubId'], message: 'Source metahub IDs must be unique within a source graph' });
        }
        sourceMetahubIds.add(source.sourceMetahubId);
        const dependencyIds = new Set();
        source.dependencies.forEach((dependency, dependencyIndex) => {
            if (dependencyIds.has(dependency.sourceId)) {
                issues.push({
                    path: ['sources', index, 'dependencies', dependencyIndex, 'sourceId'],
                    message: 'Source dependencies must be unique'
                });
            }
            dependencyIds.add(dependency.sourceId);
        });
    });
    sources.forEach((source, index) => {
        source.dependencies.forEach((dependency, dependencyIndex) => {
            const target = sourcesById.get(dependency.sourceId);
            if (!target ||
                target.namespace !== dependency.namespace ||
                target.sourceMetahubId !== dependency.sourceMetahubId ||
                target.publicationId !== dependency.publicationId ||
                target.publicationVersionId !== dependency.publicationVersionId ||
                target.snapshotHash !== dependency.snapshotHash) {
                issues.push({
                    path: ['sources', index, 'dependencies', dependencyIndex],
                    message: 'Every dependency must resolve to an included exact source revision and digest'
                });
            }
        });
    });
    const traversalState = new Map();
    let cycleReported = false;
    const visitForCycles = (sourceId) => {
        const state = traversalState.get(sourceId) ?? 0;
        if (state === 2)
            return;
        if (state === 1) {
            if (!cycleReported) {
                const sourceIndex = sourceIndexes.get(sourceId) ?? 0;
                issues.push({ path: ['sources', sourceIndex, 'dependencies'], message: 'Metahub source dependencies must be acyclic' });
                cycleReported = true;
            }
            return;
        }
        traversalState.set(sourceId, 1);
        for (const dependency of sourcesById.get(sourceId)?.dependencies ?? []) {
            if (sourcesById.has(dependency.sourceId))
                visitForCycles(dependency.sourceId);
        }
        traversalState.set(sourceId, 2);
    };
    for (const source of sources)
        visitForCycles(source.sourceId);
    if (rootSourceIds !== undefined) {
        const reachable = new Set();
        const visitFromRoot = (sourceId) => {
            if (reachable.has(sourceId))
                return;
            const source = sourcesById.get(sourceId);
            if (!source)
                return;
            reachable.add(sourceId);
            source.dependencies.forEach((dependency) => visitFromRoot(dependency.sourceId));
        };
        rootSourceIds.forEach((sourceId, index) => {
            if (!sourcesById.has(sourceId)) {
                issues.push({ path: ['rootSourceIds', index], message: 'Every root source ID must resolve to an included source' });
            }
            else {
                visitFromRoot(sourceId);
            }
        });
        sources.forEach((source, index) => {
            if (!reachable.has(source.sourceId)) {
                issues.push({ path: ['sources', index], message: 'Every source must be reachable from a declared root' });
            }
        });
    }
    return issues;
};
exports.getPublishedMetahubSourceGraphIssues = getPublishedMetahubSourceGraphIssues;
