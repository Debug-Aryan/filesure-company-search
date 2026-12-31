/**
 * Maximum query length accepted by the search engine.
 * Long user input is trimmed and truncated to this limit to prevent
 * unnecessary work in regex normalization and Fuse.js fuzzy matching.
 */
export const MAX_QUERY_LENGTH = 200;

/**
 * Safety cap when normalizing indexed dataset fields so unusually long
 * records cannot degrade index creation while preserving full real names.
 */
const MAX_FIELD_LENGTH = 1000;

/**
 * Trim and cap a raw user query string before normalization.
 *
 * @param {unknown} value
 * @param {number} [maxLength=MAX_QUERY_LENGTH]
 * @returns {string}
 */
export function sanitizeQuery(value, maxLength = MAX_QUERY_LENGTH) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLength);
}

/**
 * Normalize company names and text queries for consistent comparison.
 * - Normalizes Unicode (NFKD) and removes combining diacritical marks.
 * - Converts to lowercase.
 * - Replaces punctuation and hyphens with spaces.
 * - Collapses repeated whitespace and trims edges.
 * - Preserves meaningful words and legal suffixes (e.g., private, limited, pvt, ltd).
 *
 * @param {unknown} value
 * @param {number} [maxLength=MAX_FIELD_LENGTH]
 * @returns {string}
 */
export function normalizeText(value, maxLength = MAX_FIELD_LENGTH) {
  if (typeof value !== 'string') {
    return '';
  }

  const bounded = value.slice(0, maxLength);
  if (bounded.length === 0) {
    return '';
  }

  return bounded
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalize company numbers (CINs) for exact and partial identifier matching.
 * - Converts to uppercase.
 * - Removes all whitespace and punctuation.
 * - Preserves ASCII letters and digits only.
 *
 * @param {unknown} value
 * @param {number} [maxLength=MAX_FIELD_LENGTH]
 * @returns {string}
 */
export function normalizeCompanyNumber(value, maxLength = MAX_FIELD_LENGTH) {
  if (typeof value !== 'string') {
    return '';
  }

  const bounded = value.slice(0, maxLength);
  if (bounded.length === 0) {
    return '';
  }

  return bounded
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '');
}
