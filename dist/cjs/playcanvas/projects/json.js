"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playCanvasProjectParsedAttributesSchema = exports.playCanvasProjectPayloadSchema = exports.playCanvasProjectSettingsSchema = exports.playCanvasProjectMetadataSchema = exports.playCanvasProjectJsonValueSchema = exports.isBoundedPlayCanvasProjectJsonValue = void 0;
const zod_1 = require("zod");
const constants_js_1 = require("./constants.js");
const unsafePlayCanvasProjectJsonKeys = new Set(['__proto__', 'prototype', 'constructor']);
const isPlainPlayCanvasProjectObject = (value) => {
    if (value == null || typeof value !== 'object' || Array.isArray(value))
        return false;
    try {
        const prototype = Object.getPrototypeOf(value);
        return prototype === Object.prototype || prototype === null;
    }
    catch {
        return false;
    }
};
/** Iteratively validates bounded JSON values without recursive call-stack growth. */
const isBoundedPlayCanvasProjectJsonValue = (value) => {
    const pending = [{ value, depth: 0 }];
    const active = new WeakSet();
    let nodes = 0;
    while (pending.length > 0) {
        const current = pending.pop();
        nodes += 1;
        if (nodes > constants_js_1.PLAYCANVAS_PROJECT_JSON_MAX_NODES || current.depth > constants_js_1.PLAYCANVAS_PROJECT_JSON_MAX_DEPTH)
            return false;
        if (current.exit) {
            if (current.value && typeof current.value === 'object') {
                active.delete(current.value);
            }
            continue;
        }
        if (current.value === null || typeof current.value === 'boolean')
            continue;
        if (typeof current.value === 'string') {
            if (current.value.length > constants_js_1.PLAYCANVAS_PROJECT_JSON_MAX_STRING_LENGTH)
                return false;
            continue;
        }
        if (typeof current.value === 'number') {
            if (!Number.isFinite(current.value))
                return false;
            continue;
        }
        if (typeof current.value !== 'object')
            return false;
        if (active.has(current.value))
            return false;
        active.add(current.value);
        if (Array.isArray(current.value)) {
            if (current.value.length > constants_js_1.PLAYCANVAS_PROJECT_JSON_MAX_ARRAY_LENGTH)
                return false;
            pending.push({ value: current.value, depth: current.depth, exit: true });
            for (let index = current.value.length - 1; index >= 0; index -= 1) {
                pending.push({ value: current.value[index], depth: current.depth + 1 });
            }
            continue;
        }
        if (!isPlainPlayCanvasProjectObject(current.value))
            return false;
        let entries;
        try {
            entries = Object.entries(current.value);
        }
        catch {
            return false;
        }
        if (entries.length > constants_js_1.PLAYCANVAS_PROJECT_JSON_MAX_OBJECT_KEYS)
            return false;
        pending.push({ value: current.value, depth: current.depth, exit: true });
        for (let index = entries.length - 1; index >= 0; index -= 1) {
            const entry = entries[index];
            if (!entry)
                return false;
            const [key, child] = entry;
            if (unsafePlayCanvasProjectJsonKeys.has(key) || key.length > 160)
                return false;
            pending.push({ value: child, depth: current.depth + 1 });
        }
    }
    return true;
};
exports.isBoundedPlayCanvasProjectJsonValue = isBoundedPlayCanvasProjectJsonValue;
const playCanvasProjectJsonBytes = (value) => {
    try {
        const serialized = JSON.stringify(value);
        if (serialized === undefined)
            return null;
        return typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(serialized).byteLength : serialized.length;
    }
    catch {
        return null;
    }
};
const createBoundedPlayCanvasProjectJsonObjectSchema = (maxBytes, fieldName) => zod_1.z
    .preprocess((value) => {
    if (!isPlainPlayCanvasProjectObject(value))
        return value;
    try {
        return Object.keys(value).some((key) => unsafePlayCanvasProjectJsonKeys.has(key)) ? undefined : value;
    }
    catch {
        return undefined;
    }
}, zod_1.z.record(zod_1.z.string().min(1).max(160), zod_1.z.custom(exports.isBoundedPlayCanvasProjectJsonValue)))
    .superRefine((value, context) => {
    const keys = Object.keys(value);
    if (keys.length > constants_js_1.PLAYCANVAS_PROJECT_JSON_MAX_OBJECT_KEYS) {
        context.addIssue({
            code: 'custom',
            message: `${fieldName} contains too many fields`
        });
    }
    for (const key of keys) {
        if (unsafePlayCanvasProjectJsonKeys.has(key)) {
            context.addIssue({
                code: 'custom',
                path: [key],
                message: `${fieldName} contains a reserved key`
            });
        }
    }
    const bytes = playCanvasProjectJsonBytes(value);
    if (bytes === null || bytes > maxBytes) {
        context.addIssue({ code: 'custom', message: `${fieldName} exceeds its JSON size limit` });
    }
});
exports.playCanvasProjectJsonValueSchema = zod_1.z.custom(exports.isBoundedPlayCanvasProjectJsonValue, { message: 'Value is not a bounded PlayCanvas JSON value' });
exports.playCanvasProjectMetadataSchema = createBoundedPlayCanvasProjectJsonObjectSchema(constants_js_1.PLAYCANVAS_PROJECT_METADATA_MAX_BYTES, 'PlayCanvas project metadata');
exports.playCanvasProjectSettingsSchema = createBoundedPlayCanvasProjectJsonObjectSchema(constants_js_1.PLAYCANVAS_PROJECT_SETTINGS_MAX_BYTES, 'PlayCanvas project settings');
exports.playCanvasProjectPayloadSchema = createBoundedPlayCanvasProjectJsonObjectSchema(constants_js_1.PLAYCANVAS_PROJECT_PAYLOAD_MAX_BYTES, 'PlayCanvas project payload');
exports.playCanvasProjectParsedAttributesSchema = createBoundedPlayCanvasProjectJsonObjectSchema(constants_js_1.PLAYCANVAS_PROJECT_PARSED_ATTRIBUTES_MAX_BYTES, 'PlayCanvas parsed attributes');
