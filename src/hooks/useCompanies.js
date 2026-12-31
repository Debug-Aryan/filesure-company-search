import { useEffect, useState } from 'react';
import { EMPTY_STATS, loadCompanies } from '../services/companyService.js';

export function useCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [validationErrors, setValidationErrors] = useState([]);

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
  }, []);

  return {
    companies,
    loading,
    error,
    stats,
    validationErrors,
  };
}
