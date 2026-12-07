/** Locale-independent deterministic ordering for serialized contract values. */
export const compareStrings = (left, right) => (left < right ? -1 : left > right ? 1 : 0);
