import { useCallback, useEffect, useState } from 'react';
import { EMPTY_STATS, loadCompanies } from '../services/companyService.js';

export function useCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [validationErrors, setValidationErrors] = useState([]);
  const [reloadCount, setReloadCount] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadCount((count) => count + 1);
  }, []);

  useEffect(() => {
    let isMounted = true;

    loadCompanies()
      .then((result) => {
        if (!isMounted) {
          return;
        }
        setCompanies(result.companies);
        setStats(result.stats);
        setValidationErrors(result.errors);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) {
          return;
        }
        setCompanies([]);
        setStats(EMPTY_STATS);
        setValidationErrors([]);
        setError(
          err instanceof Error && err.message
            ? err.message
            : 'Unable to load the company dataset.'
        );
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadCount]);

  return {
    companies,
    loading,
    error,
    stats,
    validationErrors,
    retry,
  };
}
