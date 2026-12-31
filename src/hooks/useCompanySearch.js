import { useCallback, useMemo, useState } from 'react';
import { createSearchEngine } from '../services/searchService.js';

/**
 * Reusable search hook backed by a memoized search engine (normalized records + Fuse index).
 * The index is only rebuilt when the `companies` reference changes.
 *
 * @param {Array<object>} companies
 */
export function useCompanySearch(companies) {
  const [query, setQuery] = useState('');

  const searchEngine = useMemo(() => {
    const safeCompanies = Array.isArray(companies) ? companies : [];
    return createSearchEngine(safeCompanies);
  }, [companies]);

  const results = useMemo(() => searchEngine.search(query), [searchEngine, query]);

  const clearSearch = useCallback(() => {
    setQuery('');
  }, []);

  return {
    query,
    setQuery,
    results,
    searchCount: results.length,
    clearSearch,
  };
}
