const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const MATCH_DISPLAY_MAP = {
  'exact-company-number': { label: 'Exact company number match', tone: 'blue' },
  'partial-company-number': { label: 'Company number match', tone: 'slate' },
  'exact-current-name': { label: 'Exact match', tone: 'emerald' },
  'exact-previous-name': { label: 'Previous-name match', tone: 'teal' },
  'prefix-current-name': { label: 'Name match', tone: 'blue' },
  'prefix-previous-name': { label: 'Previous-name match', tone: 'teal' },
  'substring-current-name': { label: 'Name match', tone: 'slate' },
  'substring-previous-name': { label: 'Previous-name match', tone: 'teal' },
  'fuzzy-current-name': { label: 'Fuzzy match', tone: 'amber' },
  'fuzzy-previous-name': { label: 'Previous-name fuzzy match', tone: 'amber' },
};

/**
 * Format a numeric INR value using Indian digit grouping (e.g., ₹25,00,000).
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrencyINR(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    return '—';
  }
  return inrFormatter.format(amount);
}

/**
 * Convert an ISO calendar date string (YYYY-MM-DD) into a readable format
 * such as "12 Mar 2015" without creating a timezone-dependent Date object.
 *
 * @param {string} dateString
 * @returns {string}
 */
export function formatIncorporationDate(dateString) {
  if (typeof dateString !== 'string') {
    return '—';
  }

  const match = ISO_DATE_PATTERN.exec(dateString.trim());
  if (!match) {
    return dateString;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = MONTH_NAMES[monthIndex];

  if (!monthLabel || day < 1 || day > 31) {
    return dateString;
  }

  return `${day} ${monthLabel} ${year}`;
}

/**
 * Map an internal search-engine matchType to a user-friendly label and tone.
 * Raw internal Fuse.js scores are intentionally hidden from end users.
 *
 * @param {string | null} matchType
 * @returns {{ label: string, tone: string } | null}
 */
export function getMatchDisplayInfo(matchType) {
  if (!matchType) {
    return null;
  }
  return MATCH_DISPLAY_MAP[matchType] ?? null;
}
