/** Fallback key sequence used when no hint keys are configured. */
export const DEFAULT_HINT_KEYS = '1234567890';

/** Fallback key that toggles the hint overlay. */
export const DEFAULT_HINT_TOGGLE_KEY = 'g';

const PRINTABLE_ASCII_MIN = 33;
const PRINTABLE_ASCII_MAX = 126;

/**
 * Reports whether a single character can be used as a hint key.
 * Accepts printable ASCII only, which excludes space and every control character.
 */
export function isUsableHintChar(char: string): boolean {
    if (char.length !== 1) return false;
    const code = char.charCodeAt(0);
    return code >= PRINTABLE_ASCII_MIN && code <= PRINTABLE_ASCII_MAX;
}

/**
 * Normalizes a hint key sequence.
 *
 * Lowercases the input, drops characters that cannot be a hint key, drops the toggle key so
 * it never shadows a site, and keeps only the first occurrence of each repeated character.
 */
export function sanitizeHintKeys(raw: string, toggleKey: string): string {
    const seen = new Set<string>();
    let result = '';

    for (const char of raw.toLowerCase()) {
        if (!isUsableHintChar(char)) continue;
        if (char === toggleKey) continue;
        if (seen.has(char)) continue;
        seen.add(char);
        result += char;
    }

    return result;
}

/**
 * Normalizes the hint toggle key to a single usable character.
 * Returns an empty string when the input holds no usable character.
 */
export function sanitizeToggleKey(raw: string): string {
    for (const char of raw.toLowerCase()) {
        if (isUsableHintChar(char)) return char;
    }
    return '';
}