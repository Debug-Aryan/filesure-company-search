import Fuse from 'fuse.js';
import {
  MAX_QUERY_LENGTH,
  normalizeCompanyNumber,
  normalizeText,
  sanitizeQuery,
} from './normalization.js';

/**
 * Minimum normalized character length required before Fuse.js fuzzy matching
 * runs. Shorter queries (1-2 chars) still support exact, prefix and substring
 * matching without generating noisy approximate matches.
 */
export const MIN_FUZZY_QUERY_LENGTH = 3;

/**
 * Default Fuse.js configuration for approximate company-name matching.
 * Company numbers are intentionally excluded from Fuse.js because identifiers
 * must only match exactly or by normalized substring.
 */
export const DEFAULT_FUSE_OPTIONS = {
  includeScore: true,
  includeMatches: true,
  ignoreLocation: true,
  // Tuned from initial 0.35 down to 0.30 after testing against all 600 records:
  // keeps 100% recall on single-char edits, transpositions and "Blupeek"-style typos
  // while reducing legal-suffix ("Private Limited") noise by ~30-64%.
  threshold: 0.3,
  keys: [
    { name: 'normalizedName', weight: 0.7 },
    { name: 'normalizedOldName', weight: 0.3 },
  ],
};

/**
 * Ranking priority (lower number = higher priority).
 *
 * Note on `partial-company-number`: exact company numbers always take rank 1.
 * Partial identifier matches are placed at rank 10 so genuine name matches
 * (e.g., searching a short token that happens to appear inside CIN state codes)
 * remain above coincidental identifier substrings. For CIN-like queries that
 * do not match company names, partial CIN matches still surface cleanly and
 * CIN prefix hits are sorted ahead of mid-string hits.
 */
export const MATCH_PRIORITY = {
  'exact-company-number': 1,
  'exact-current-name': 2,
  'exact-previous-name': 3,
  'prefix-current-name': 4,
  'prefix-previous-name': 5,
  'substring-current-name': 6,
  'substring-previous-name': 7,
  'fuzzy-current-name': 8,
  'fuzzy-previous-name': 9,
  'partial-company-number': 10,
};

function buildIndexedRecords(companies) {
  if (!Array.isArray(companies)) {
    return [];
  }

  return companies.map((company, index) => {
    const normalizedNumber = normalizeCompanyNumber(company?.company_number);
    const normalizedName = normalizeText(company?.name);
    const normalizedOldName = company?.old_name ? normalizeText(company.old_name) : '';

    return {
      // Fallback to array index only if a synthetic record omits company_number.
      key: normalizedNumber || `__record_${index}`,
      company,
      normalizedNumber,
      normalizedName,
      normalizedOldName,
    };
  });
}

function createFuzzyIndex(indexedRecords, options = {}) {
  const fuseOptions = {
    ...DEFAULT_FUSE_OPTIONS,
    ...options,
    keys: DEFAULT_FUSE_OPTIONS.keys,
  };

  return new Fuse(indexedRecords, fuseOptions);
}

function recordBestMatch(bestMatches, recordKey, candidate) {
  const existing = bestMatches.get(recordKey);
  if (!existing) {
    bestMatches.set(recordKey, candidate);
    return;
  }

  const existingPriority = MATCH_PRIORITY[existing.matchType];
  const candidatePriority = MATCH_PRIORITY[candidate.matchType];

  if (candidatePriority < existingPriority) {
    bestMatches.set(recordKey, candidate);
    return;
  }

  if (candidatePriority === existingPriority && candidate.score < existing.score) {
    bestMatches.set(recordKey, candidate);
  }
}

function matchCompanyNumber(indexedRecords, normalizedNumberQuery, bestMatches) {
  if (!normalizedNumberQuery) {
    return;
  }

  for (const record of indexedRecords) {
    if (!record.normalizedNumber) {
      continue;
    }

    if (record.normalizedNumber === normalizedNumberQuery) {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'exact-company-number',
        matchedField: 'company_number',
        matchedValue: record.company.company_number,
        // Direct matches always use score 0 (Fuse scores are reserved for fuzzy hits).
        score: 0,
      });
    } else if (record.normalizedNumber.includes(normalizedNumberQuery)) {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'partial-company-number',
        matchedField: 'company_number',
        matchedValue: record.company.company_number,
        score: 0,
      });
    }
  }
}

function matchExactNames(indexedRecords, normalizedTextQuery, bestMatches) {
  if (!normalizedTextQuery) {
    return;
  }

  for (const record of indexedRecords) {
    if (record.normalizedName && record.normalizedName === normalizedTextQuery) {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'exact-current-name',
        matchedField: 'name',
        matchedValue: record.company.name,
        score: 0,
      });
    }

    if (record.normalizedOldName && record.normalizedOldName === normalizedTextQuery) {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'exact-previous-name',
        matchedField: 'old_name',
        matchedValue: record.company.old_name,
        score: 0,
      });
    }
  }
}

function matchPrefixNames(indexedRecords, normalizedTextQuery, bestMatches) {
  if (!normalizedTextQuery) {
    return;
  }

  for (const record of indexedRecords) {
    if (
      record.normalizedName &&
      record.normalizedName !== normalizedTextQuery &&
      record.normalizedName.startsWith(normalizedTextQuery)
    ) {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'prefix-current-name',
        matchedField: 'name',
        matchedValue: record.company.name,
        score: 0,
      });
    }

    if (
      record.normalizedOldName &&
      record.normalizedOldName !== normalizedTextQuery &&
      record.normalizedOldName.startsWith(normalizedTextQuery)
    ) {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'prefix-previous-name',
        matchedField: 'old_name',
        matchedValue: record.company.old_name,
        score: 0,
      });
    }
  }
}

function matchSubstringNames(indexedRecords, normalizedTextQuery, bestMatches) {
  if (!normalizedTextQuery) {
    return;
  }

  for (const record of indexedRecords) {
    if (
      record.normalizedName &&
      !record.normalizedName.startsWith(normalizedTextQuery) &&
      record.normalizedName.includes(normalizedTextQuery)
    ) {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'substring-current-name',
        matchedField: 'name',
        matchedValue: record.company.name,
        score: 0,
      });
    }

    if (
      record.normalizedOldName &&
      !record.normalizedOldName.startsWith(normalizedTextQuery) &&
      record.normalizedOldName.includes(normalizedTextQuery)
    ) {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'substring-previous-name',
        matchedField: 'old_name',
        matchedValue: record.company.old_name,
        score: 0,
      });
    }
  }
}

function matchFuzzyNames(fuse, normalizedTextQuery, bestMatches) {
  if (normalizedTextQuery.length < MIN_FUZZY_QUERY_LENGTH) {
    return;
  }

  const fuseResults = fuse.search(normalizedTextQuery);

  for (const result of fuseResults) {
    const record = result.item;
    const matchKeys = new Set((result.matches ?? []).map((match) => match.key));
    const hasCurrentMatch = matchKeys.has('normalizedName');
    const hasPreviousMatch = matchKeys.has('normalizedOldName') && Boolean(record.company.old_name);

    if (!hasCurrentMatch && !hasPreviousMatch) {
      continue;
    }

    // Preserve Fuse's actual relevance score (0 = perfect match, higher = looser).
    const fuseScore = typeof result.score === 'number' ? result.score : 1;

    if (hasCurrentMatch) {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'fuzzy-current-name',
        matchedField: 'name',
        matchedValue: record.company.name,
        score: fuseScore,
      });
    } else {
      recordBestMatch(bestMatches, record.key, {
        company: record.company,
        matchType: 'fuzzy-previous-name',
        matchedField: 'old_name',
        matchedValue: record.company.old_name,
        score: fuseScore,
      });
    }
  }
}

function rankSearchResults(bestMatches, normalizedNumberQuery) {
  return [...bestMatches.values()].sort((a, b) => {
    const priorityDiff = MATCH_PRIORITY[a.matchType] - MATCH_PRIORITY[b.matchType];
    if (priorityDiff !== 0) {
      return priorityDiff;
    }

    // For fuzzy matches of equal priority, lower Fuse score ranks first.
    if (a.score !== b.score) {
      return a.score - b.score;
    }

    // For partial company-number matches, prefer CIN prefixes over mid-string hits.
    if (a.matchType === 'partial-company-number' && normalizedNumberQuery) {
      const aStarts = normalizeCompanyNumber(a.company.company_number).startsWith(
        normalizedNumberQuery
      );
      const bStarts = normalizeCompanyNumber(b.company.company_number).startsWith(
        normalizedNumberQuery
      );
      if (aStarts !== bStarts) {
        return aStarts ? -1 : 1;
      }
    }

    const nameCompare = (a.company.name ?? '').localeCompare(b.company.name ?? '');
    if (nameCompare !== 0) {
      return nameCompare;
    }

    return (a.company.company_number ?? '').localeCompare(b.company.company_number ?? '');
  });
}

/**
 * Build a reusable search engine over a company dataset.
 * Construct once per dataset change and call `search(query)` per keystroke
 * so the normalized records and Fuse.js index are never rebuilt unnecessarily.
 *
 * @param {Array<object>} companies
 * @param {object} [options] Optional Fuse.js option overrides (e.g., threshold).
 */
export function createSearchEngine(companies, options = {}) {
  const indexedRecords = buildIndexedRecords(companies);
  const fuse = createFuzzyIndex(indexedRecords, options);

  function search(rawQuery) {
    const sanitized = sanitizeQuery(rawQuery, MAX_QUERY_LENGTH);
    if (!sanitized) {
      return [];
    }

    const normalizedTextQuery = normalizeText(sanitized, MAX_QUERY_LENGTH);
    const normalizedNumberQuery = normalizeCompanyNumber(sanitized, MAX_QUERY_LENGTH);

    if (!normalizedTextQuery && !normalizedNumberQuery) {
      return [];
    }

    const bestMatches = new Map();

    // Run deterministic matching strategies first so direct hits always take priority.
    matchCompanyNumber(indexedRecords, normalizedNumberQuery, bestMatches);
    matchExactNames(indexedRecords, normalizedTextQuery, bestMatches);
    matchPrefixNames(indexedRecords, normalizedTextQuery, bestMatches);
    matchSubstringNames(indexedRecords, normalizedTextQuery, bestMatches);

    // Run Fuse.js approximate name matching only for queries >= 3 normalized characters.
    matchFuzzyNames(fuse, normalizedTextQuery, bestMatches);

    return rankSearchResults(bestMatches, normalizedNumberQuery);
  }

  return {
    search,
    size: indexedRecords.length,
  };
}

/**
 * Convenience helper for one-off searches (e.g., scripts or isolated tests).
 */
export function searchCompanies(companies, query, options = {}) {
  return createSearchEngine(companies, options).search(query);
}
