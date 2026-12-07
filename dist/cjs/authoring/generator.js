"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveDomainSeedRowData = exports.validateDomainGeneratorStepOrder = exports.seedDomainRowsStepSchema = exports.createDomainObjectsStepSchema = exports.seedDomainRowsParamsSchema = exports.domainSeedRowSchema = exports.domainSeedRowDataSchema = exports.domainObjectRowReferenceSchema = exports.createDomainObjectsParamsSchema = exports.domainObjectDefinitionSchema = exports.domainObjectReferenceSchema = exports.DOMAIN_GENERATOR_LIMITS = exports.DOMAIN_GENERATOR_STEP_TYPES = exports.DOMAIN_OBJECT_DATA_TYPES = void 0;
const zod_1 = require("zod");
exports.DOMAIN_OBJECT_DATA_TYPES = ['STRING', 'NUMBER', 'DATE', 'BOOLEAN', 'REF'];
exports.DOMAIN_GENERATOR_STEP_TYPES = ['createDomainObjects', 'seedDomainRows'];
exports.DOMAIN_GENERATOR_LIMITS = Object.freeze({
    maxCodenameLength: 160,
    maxKeyLength: 160,
    maxLocalizedNameLength: 240,
    maxComponentCount: 256,
    maxObjectCount: 256,
    maxSeedRowCount: 2_000,
    maxStepCount: 256,
    maxDependencies: 128,
    maxDataDepth: 16,
    maxDataNodes: 4_096,
    maxArrayLength: 256,
    maxObjectProperties: 256,
    maxDataKeyLength: 128,
    maxDataStringLength: 8_192,
    maxDomainObjectsBytes: 2 * 1024 * 1024,
    maxSeedRowsBytes: 8 * 1024 * 1024
});
const CODE_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_.-]*$(?![\s\S])/u;
const ROW_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]*$(?![\s\S])/u;
const UUID_V7_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$(?![\s\S])/u;
const unsafeDataKeys = new Set(['__proto__', 'prototype', 'constructor']);
const hasControlCharacters = (value) => {
    for (const character of value) {
        const codePoint = character.codePointAt(0);
        if (codePoint != null && (codePoint <= 0x1f || codePoint === 0x7f))
            return true;
    }
    return false;
};
const codenameSchema = zod_1.z.string().min(1).max(exports.DOMAIN_GENERATOR_LIMITS.maxCodenameLength).regex(CODE_NAME_PATTERN);
const rowKeySchema = zod_1.z.string().min(1).max(exports.DOMAIN_GENERATOR_LIMITS.maxKeyLength).regex(ROW_KEY_PATTERN);
const localizedTextSchema = zod_1.z
    .string()
    .min(1)
    .max(exports.DOMAIN_GENERATOR_LIMITS.maxLocalizedNameLength)
    .refine((value) => value === value.trim() && !hasControlCharacters(value), 'Expected bounded text without surrounding whitespace or control characters');
exports.domainObjectReferenceSchema = zod_1.z
    .object({
    kind: zod_1.z.enum(['object', 'enumeration']),
    codename: codenameSchema
})
    .strict();
const domainObjectComponentSchema = zod_1.z
    .object({
    codename: codenameSchema,
    dataType: zod_1.z.enum(exports.DOMAIN_OBJECT_DATA_TYPES),
    scale: zod_1.z.number().int().min(0).max(18).optional(),
    required: zod_1.z.boolean().optional(),
    serverOwned: zod_1.z.boolean().optional(),
    ref: exports.domainObjectReferenceSchema.optional()
})
    .strict()
    .superRefine((component, context) => {
    if (component.scale !== undefined && component.dataType !== 'NUMBER') {
        context.addIssue({
            code: 'custom',
            path: ['scale'],
            message: 'Scale is only valid for NUMBER components'
        });
    }
    if (component.dataType === 'REF' && component.ref === undefined) {
        context.addIssue({
            code: 'custom',
            path: ['ref'],
            message: 'REF components require an object or enumeration target'
        });
    }
    if (component.dataType !== 'REF' && component.ref !== undefined) {
        context.addIssue({
            code: 'custom',
            path: ['ref'],
            message: 'Only REF components may declare a reference target'
        });
    }
});
exports.domainObjectDefinitionSchema = zod_1.z
    .object({
    codename: codenameSchema,
    name: zod_1.z
        .object({
        en: localizedTextSchema,
        ru: localizedTextSchema
    })
        .strict(),
    components: zod_1.z.array(domainObjectComponentSchema).max(exports.DOMAIN_GENERATOR_LIMITS.maxComponentCount)
})
    .strict()
    .superRefine((definition, context) => {
    const codenames = new Set();
    definition.components.forEach((component, index) => {
        if (codenames.has(component.codename)) {
            context.addIssue({
                code: 'custom',
                path: ['components', index, 'codename'],
                message: 'Component codenames must be unique within an object'
            });
        }
        codenames.add(component.codename);
    });
});
const serializedByteLength = (value) => new TextEncoder().encode(JSON.stringify(value)).byteLength;
exports.createDomainObjectsParamsSchema = zod_1.z
    .object({
    objects: zod_1.z.array(exports.domainObjectDefinitionSchema).max(exports.DOMAIN_GENERATOR_LIMITS.maxObjectCount)
})
    .strict()
    .superRefine((params, context) => {
    const codenames = new Set();
    params.objects.forEach((definition, index) => {
        if (codenames.has(definition.codename)) {
            context.addIssue({
                code: 'custom',
                path: ['objects', index, 'codename'],
                message: 'Object codenames must be unique'
            });
        }
        codenames.add(definition.codename);
    });
    if (serializedByteLength(params.objects) > exports.DOMAIN_GENERATOR_LIMITS.maxDomainObjectsBytes) {
        context.addIssue({
            code: 'custom',
            path: ['objects'],
            message: 'Domain object definitions exceed the maximum serialized size'
        });
    }
});
const objectRowReferenceTargetSchema = zod_1.z
    .object({
    objectCodename: codenameSchema,
    key: rowKeySchema
})
    .strict();
exports.domainObjectRowReferenceSchema = zod_1.z
    .object({
    $objectRef: objectRowReferenceTargetSchema
})
    .strict();
const invalidData = Symbol('invalid-domain-seed-data');
const addDataIssue = (context, path, message) => {
    context.addIssue({ code: 'custom', path, message });
    return invalidData;
};
const parseDomainDataValue = (candidate, context, path, depth, budget) => {
    if (depth > exports.DOMAIN_GENERATOR_LIMITS.maxDataDepth) {
        return addDataIssue(context, path, 'Seed row data exceeds the maximum nesting depth');
    }
    budget.nodes += 1;
    if (budget.nodes > exports.DOMAIN_GENERATOR_LIMITS.maxDataNodes) {
        return addDataIssue(context, path, 'Seed row data exceeds the maximum node count');
    }
    if (candidate === null || typeof candidate === 'boolean')
        return candidate;
    if (typeof candidate === 'string') {
        if (candidate.length > exports.DOMAIN_GENERATOR_LIMITS.maxDataStringLength) {
            return addDataIssue(context, path, 'Seed row data string exceeds the maximum length');
        }
        return candidate;
    }
    if (typeof candidate === 'number') {
        if (!Number.isFinite(candidate))
            return addDataIssue(context, path, 'Seed row data numbers must be finite');
        return Object.is(candidate, -0) ? 0 : candidate;
    }
    if (typeof candidate !== 'object')
        return addDataIssue(context, path, 'Seed row data contains an unsupported value');
    try {
        if (Array.isArray(candidate)) {
            if (Object.getPrototypeOf(candidate) !== Array.prototype) {
                return addDataIssue(context, path, 'Seed row arrays must have a safe prototype');
            }
            if (candidate.length > exports.DOMAIN_GENERATOR_LIMITS.maxArrayLength) {
                return addDataIssue(context, path, 'Seed row array exceeds the maximum length');
            }
            const ownKeys = Reflect.ownKeys(candidate);
            if (ownKeys.length !== candidate.length + 1 || ownKeys.some((key) => typeof key !== 'string')) {
                return addDataIssue(context, path, 'Seed row arrays must not have custom or symbol properties');
            }
            const values = [];
            for (let index = 0; index < candidate.length; index += 1) {
                const descriptor = Object.getOwnPropertyDescriptor(candidate, String(index));
                if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) {
                    return addDataIssue(context, [...path, index], 'Seed row arrays must contain dense data values');
                }
                const value = parseDomainDataValue(descriptor.value, context, [...path, index], depth + 1, budget);
                if (value === invalidData)
                    return invalidData;
                values.push(value);
            }
            return values;
        }
        const prototype = Object.getPrototypeOf(candidate);
        if (prototype !== Object.prototype && prototype !== null) {
            return addDataIssue(context, path, 'Seed row objects must have a plain or null prototype');
        }
        const ownKeys = Reflect.ownKeys(candidate);
        if (ownKeys.length > exports.DOMAIN_GENERATOR_LIMITS.maxObjectProperties) {
            return addDataIssue(context, path, 'Seed row object exceeds the maximum property count');
        }
        if (ownKeys.some((key) => typeof key !== 'string')) {
            return addDataIssue(context, path, 'Seed row objects must not contain symbol keys');
        }
        const keys = ownKeys;
        if (keys.includes('$objectRef')) {
            if (keys.length !== 1) {
                return addDataIssue(context, path, 'Typed object row references must contain only a valid $objectRef target');
            }
            const referenceDescriptor = Object.getOwnPropertyDescriptor(candidate, '$objectRef');
            if (!referenceDescriptor || !referenceDescriptor.enumerable || !('value' in referenceDescriptor)) {
                return addDataIssue(context, path, 'Typed object row references must use enumerable data properties');
            }
            const referenceTarget = referenceDescriptor.value;
            if (referenceTarget === null || typeof referenceTarget !== 'object' || Array.isArray(referenceTarget)) {
                return addDataIssue(context, path, 'Typed object row references must contain an object target');
            }
            const targetPrototype = Object.getPrototypeOf(referenceTarget);
            if (targetPrototype !== Object.prototype && targetPrototype !== null) {
                return addDataIssue(context, path, 'Typed object row reference targets must have a plain or null prototype');
            }
            const targetKeys = Reflect.ownKeys(referenceTarget);
            if (targetKeys.length !== 2 ||
                targetKeys.some((key) => typeof key !== 'string') ||
                !targetKeys.includes('objectCodename') ||
                !targetKeys.includes('key')) {
                return addDataIssue(context, path, 'Typed object row reference targets may contain only objectCodename and key');
            }
            const codenameDescriptor = Object.getOwnPropertyDescriptor(referenceTarget, 'objectCodename');
            const keyDescriptor = Object.getOwnPropertyDescriptor(referenceTarget, 'key');
            if (!codenameDescriptor ||
                !codenameDescriptor.enumerable ||
                !('value' in codenameDescriptor) ||
                !keyDescriptor ||
                !keyDescriptor.enumerable ||
                !('value' in keyDescriptor)) {
                return addDataIssue(context, path, 'Typed object row reference targets must use enumerable data properties');
            }
            const reference = exports.domainObjectRowReferenceSchema.safeParse({
                $objectRef: {
                    objectCodename: codenameDescriptor.value,
                    key: keyDescriptor.value
                }
            });
            if (!reference.success) {
                return addDataIssue(context, path, 'Typed object row references must contain only a valid $objectRef target');
            }
            return reference.data;
        }
        const result = {};
        for (const key of keys) {
            if (unsafeDataKeys.has(key))
                return addDataIssue(context, [...path, key], 'Seed row objects must not contain unsafe keys');
            if (key.length > exports.DOMAIN_GENERATOR_LIMITS.maxDataKeyLength) {
                return addDataIssue(context, [...path, key], 'Seed row object key exceeds the maximum length');
            }
            const descriptor = Object.getOwnPropertyDescriptor(candidate, key);
            if (!descriptor || !descriptor.enumerable || !('value' in descriptor)) {
                return addDataIssue(context, [...path, key], 'Seed row objects must contain enumerable data properties');
            }
            const value = parseDomainDataValue(descriptor.value, context, [...path, key], depth + 1, budget);
            if (value === invalidData)
                return invalidData;
            Object.defineProperty(result, key, {
                value,
                enumerable: true,
                configurable: true,
                writable: true
            });
        }
        return result;
    }
    catch {
        return addDataIssue(context, path, 'Seed row data contains an unreadable or unsafe object');
    }
};
exports.domainSeedRowDataSchema = zod_1.z.unknown().transform((candidate, context) => {
    const parsed = parseDomainDataValue(candidate, context, [], 0, { nodes: 0 });
    if (parsed === invalidData)
        return zod_1.z.NEVER;
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed) || '$objectRef' in parsed) {
        context.addIssue({ code: 'custom', message: 'Seed row data must be a plain object' });
        return zod_1.z.NEVER;
    }
    return parsed;
});
exports.domainSeedRowSchema = zod_1.z
    .object({
    objectCodename: codenameSchema,
    key: rowKeySchema,
    data: exports.domainSeedRowDataSchema
})
    .strict();
const rowIdentity = (objectCodename, key) => JSON.stringify([objectCodename, key]);
const collectRowReferences = (value, path = [], references = []) => {
    if (value === null || typeof value !== 'object')
        return references;
    if (!Array.isArray(value) && Object.keys(value).length === 1 && Object.hasOwn(value, '$objectRef')) {
        references.push({
            reference: value.$objectRef,
            path
        });
        return references;
    }
    if (Array.isArray(value)) {
        value.forEach((entry, index) => collectRowReferences(entry, [...path, index], references));
        return references;
    }
    for (const [key, entry] of Object.entries(value))
        collectRowReferences(entry, [...path, key], references);
    return references;
};
exports.seedDomainRowsParamsSchema = zod_1.z
    .object({
    rows: zod_1.z.array(exports.domainSeedRowSchema).max(exports.DOMAIN_GENERATOR_LIMITS.maxSeedRowCount)
})
    .strict()
    .superRefine((params, context) => {
    const seenRows = new Set();
    params.rows.forEach((row, index) => {
        const identity = rowIdentity(row.objectCodename, row.key);
        if (seenRows.has(identity)) {
            context.addIssue({
                code: 'custom',
                path: ['rows', index, 'key'],
                message: 'Seed row keys must be unique within each object'
            });
        }
        for (const { reference, path } of collectRowReferences(row.data)) {
            if (!seenRows.has(rowIdentity(reference.objectCodename, reference.key))) {
                context.addIssue({
                    code: 'custom',
                    path: ['rows', index, 'data', ...path],
                    message: 'Object row references must resolve to an earlier seed row'
                });
            }
        }
        seenRows.add(identity);
    });
    if (serializedByteLength(params.rows) > exports.DOMAIN_GENERATOR_LIMITS.maxSeedRowsBytes) {
        context.addIssue({
            code: 'custom',
            path: ['rows'],
            message: 'Seed rows exceed the maximum serialized size'
        });
    }
});
const generatorStepIdSchema = zod_1.z.string().min(1).max(exports.DOMAIN_GENERATOR_LIMITS.maxCodenameLength).regex(CODE_NAME_PATTERN);
const generatorDependenciesSchema = zod_1.z
    .array(generatorStepIdSchema)
    .max(exports.DOMAIN_GENERATOR_LIMITS.maxDependencies)
    .refine((dependencies) => new Set(dependencies).size === dependencies.length, 'Step dependencies must be unique');
exports.createDomainObjectsStepSchema = zod_1.z
    .object({
    id: zod_1.z.literal('createDomainObjects'),
    type: zod_1.z.literal('createDomainObjects'),
    dependsOn: generatorDependenciesSchema.optional(),
    params: exports.createDomainObjectsParamsSchema
})
    .strict();
exports.seedDomainRowsStepSchema = zod_1.z
    .object({
    id: zod_1.z.literal('seedDomainRows'),
    type: zod_1.z.literal('seedDomainRows'),
    dependsOn: generatorDependenciesSchema.optional(),
    params: exports.seedDomainRowsParamsSchema
})
    .strict();
/** Checks the canonical placement of domain authoring steps inside a generator plan. */
const validateDomainGeneratorStepOrder = (steps) => {
    if (!Array.isArray(steps) || steps.length > exports.DOMAIN_GENERATOR_LIMITS.maxStepCount) {
        throw new TypeError('Generator steps must be a bounded array');
    }
    const indexOfUniqueStep = (type) => {
        const indexes = steps.flatMap((step, index) => (step?.type === type ? [index] : []));
        if (indexes.length > 1)
            throw new TypeError(`Generator step ${type} must be unique`);
        return indexes[0] ?? -1;
    };
    const collectionsIndex = indexOfUniqueStep('createObjectCollections');
    const objectsIndex = indexOfUniqueStep('createDomainObjects');
    const rowsIndex = indexOfUniqueStep('seedDomainRows');
    const publicationIndexes = steps.flatMap((step, index) => (/^publish/i.test(step.type) ? [index] : []));
    if (objectsIndex >= 0 && (collectionsIndex < 0 || collectionsIndex >= objectsIndex)) {
        throw new TypeError('createDomainObjects must follow createObjectCollections');
    }
    if (rowsIndex >= 0 && (objectsIndex < 0 || objectsIndex >= rowsIndex)) {
        throw new TypeError('seedDomainRows must follow createDomainObjects');
    }
    if (rowsIndex >= 0 && publicationIndexes.some((index) => rowsIndex >= index)) {
        throw new TypeError('seedDomainRows must precede publication steps');
    }
    if (collectionsIndex < 0 || objectsIndex < 0 || rowsIndex < 0 || publicationIndexes.length === 0) {
        throw new TypeError('Generator steps must include object collections, domain objects, domain rows, and publication');
    }
    steps.forEach((step, index) => {
        if (step.dependsOn?.includes('createDomainObjects') && objectsIndex >= index) {
            throw new TypeError('Steps depending on createDomainObjects must follow it');
        }
        if (step.dependsOn?.includes('seedDomainRows') && rowsIndex >= index) {
            throw new TypeError('Steps depending on seedDomainRows must follow it');
        }
    });
};
exports.validateDomainGeneratorStepOrder = validateDomainGeneratorStepOrder;
/** Replaces typed references using UUIDs for rows that the caller has already seeded. */
const resolveDomainSeedRowData = (input, resolveEarlierRowUuid) => {
    if (typeof resolveEarlierRowUuid !== 'function')
        throw new TypeError('An earlier-row UUID resolver is required');
    const data = exports.domainSeedRowDataSchema.parse(input);
    const resolveValue = (value) => {
        if (value === null || typeof value !== 'object')
            return value;
        if (!Array.isArray(value) && Object.keys(value).length === 1 && Object.hasOwn(value, '$objectRef')) {
            const reference = value.$objectRef;
            const rowUuid = resolveEarlierRowUuid(reference.objectCodename, reference.key);
            if (rowUuid === undefined) {
                throw new TypeError(`No earlier seed row exists for ${reference.objectCodename}/${reference.key}`);
            }
            if (!UUID_V7_PATTERN.test(rowUuid))
                throw new TypeError('Resolved seed row identifiers must be canonical UUID v7 values');
            return rowUuid;
        }
        if (Array.isArray(value))
            return value.map(resolveValue);
        const resolved = {};
        for (const [key, entry] of Object.entries(value)) {
            Object.defineProperty(resolved, key, {
                value: resolveValue(entry),
                enumerable: true,
                configurable: true,
                writable: true
            });
        }
        return resolved;
    };
    return resolveValue(data);
};
exports.resolveDomainSeedRowData = resolveDomainSeedRowData;
