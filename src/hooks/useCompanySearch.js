import { useCallback, useMemo, useState } from 'react';
import { sanitizeQuery } from '../services/normalization.js';
import { createSearchEngine } from '../services/searchService.js';

export const ALL_FILTER_VALUE = '';

/**
 * Extract unique, non-empty, alphabetically sorted string options for a company field.
 *
 * @param {Array<object>} companies
 * @param {'state' | 'status'} field
 * @returns {Array<string>}
 */
export function getFilterOptions(companies, field) {
  if (!Array.isArray(companies) || companies.length === 0) {
    return [];
  }

  const uniqueValues = new Set();

  for (const company of companies) {
    const rawValue = company?.[field];
    if (typeof rawValue !== 'string') {
      continue;
    }
    const trimmed = rawValue.trim();
    if (trimmed !== '') {
      uniqueValues.add(trimmed);
    }
  }

  return [...uniqueValues].sort((a, b) => a.localeCompare(b));
}

/**
 * Apply selected state and status filters without mutating the input array
 * or changing the relevance order of search results.
 *
 * @param {Array<{ company: object }>} entries
 * @param {string} selectedState Empty string represents All States.
 * @param {string} selectedStatus Empty string represents All Statuses.
 * @returns {Array<{ company: object }>}
 */
export function applyCompanyFilters(
  entries,
  selectedState = ALL_FILTER_VALUE,
  selectedStatus = ALL_FILTER_VALUE
) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return [];
  }

  const hasStateFilter = selectedState !== ALL_FILTER_VALUE;
  const hasStatusFilter = selectedStatus !== ALL_FILTER_VALUE;

  if (!hasStateFilter && !hasStatusFilter) {
    return entries;
  }

  return entries.filter(({ company }) => {
    if (hasStateFilter && company?.state !== selectedState) {
      return false;
    }
    if (hasStatusFilter && company?.status !== selectedStatus) {
      return false;
    }
    return true;
  });
}

/**
 * Reusable search and filter hook backed by a memoized Fuse.js search engine.
 *
 * Result counts represent consecutive stages of the pipeline:
 * - `totalCompanies`: total number of valid records loaded from the dataset.
 * - `searchMatchCount`: records matching the current query before filters are applied
 *   (equals `totalCompanies` when the query is empty).
 * - `filteredResultCount`: records remaining after state and status filters are applied.
 *
 * Compatibility note: `results` mirrors `filteredResults` and `searchCount`
 * mirrors `filteredResultCount`.
 *
 * @param {Array<object>} companies
 */
export function useCompanySearch(companies) {
  const [query, setQuery] = useState('');
  const [selectedState, setSelectedState] = useState(ALL_FILTER_VALUE);
  const [selectedStatus, setSelectedStatus] = useState(ALL_FILTER_VALUE);

  const safeCompanies = useMemo(
    () => (Array.isArray(companies) ? companies : []),
    [companies]
  );

  // Build the normalized records and Fuse index only when the dataset changes.
  const searchEngine = useMemo(
    () => createSearchEngine(safeCompanies),
    [safeCompanies]
  );

  const availableStates = useMemo(
    () => getFilterOptions(safeCompanies, 'state'),
    [safeCompanies]
  );

  const availableStatuses = useMemo(
    () => getFilterOptions(safeCompanies, 'status'),
    [safeCompanies]
  );

  const hasQuery = sanitizeQuery(query).length > 0;

  // Run the search engine only when the query or engine changes; filter changes
  // reuse `baseResults` without touching Fuse.js.
  const baseResults = useMemo(() => {
    if (hasQuery) {
      return searchEngine.search(query);
    }

    return safeCompanies.map((company) => ({
      company,
      matchType: null,
      matchedField: null,
      matchedValue: null,
      score: 0,
    }));
  }, [hasQuery, query, searchEngine, safeCompanies]);

  const filteredResults = useMemo(
    () => applyCompanyFilters(baseResults, selectedState, selectedStatus),
    [baseResults, selectedState, selectedStatus]
  );

  const clearSearch = useCallback(() => {
    setQuery('');
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedState(ALL_FILTER_VALUE);
    setSelectedStatus(ALL_FILTER_VALUE);
  }, []);

  const clearAll = useCallback(() => {
    setQuery('');
    setSelectedState(ALL_FILTER_VALUE);
    setSelectedStatus(ALL_FILTER_VALUE);
  }, []);

  const totalCompanies = safeCompanies.length;
  const searchMatchCount = baseResults.length;
  const filteredResultCount = filteredResults.length;

  return {
    query,
    setQuery,
    selectedState,
    setSelectedState,
    selectedStatus,
    setSelectedStatus,
    availableStates,
    availableStatuses,
    filteredResults,
    results: filteredResults,
    searchCount: filteredResultCount,
    totalCompanies,
    searchMatchCount,
    filteredResultCount,
    clearSearch,
    clearFilters,
    clearAll,
  };
}
