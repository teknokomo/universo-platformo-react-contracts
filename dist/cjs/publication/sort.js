"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compareStrings = void 0;
/** Locale-independent deterministic ordering for serialized contract values. */
const compareStrings = (left, right) => (left < right ? -1 : left > right ? 1 : 0);
exports.compareStrings = compareStrings;
