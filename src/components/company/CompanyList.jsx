import { useState } from 'react';
import CompanyCard from './CompanyCard.jsx';

const PAGE_SIZE = 50;

function CompanyList({
  results,
  totalResults,
  hasQuery,
  hasFilters,
}) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const count = typeof totalResults === 'number' ? totalResults : results.length;
  const visibleResults = results.slice(0, visibleCount);
  const remaining = count - visibleResults.length;

  const summaryContext = hasQuery
    ? hasFilters
      ? 'matching your search and filters'
      : 'matching your search'
    : 'matching the selected filters';

  return (
    <section aria-label="Company search results" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium text-slate-700">
          Showing{' '}
          <span className="font-semibold tabular-nums text-slate-900">
            {count.toLocaleString('en-IN')}
          </span>{' '}
          {count === 1 ? 'company' : 'companies'} {summaryContext}
        </h2>
        {remaining > 0 && (
          <p className="text-xs text-slate-500">
            Displaying first {visibleResults.length.toLocaleString('en-IN')} of{' '}
            {count.toLocaleString('en-IN')}
          </p>
        )}
      </div>

      <ul className="space-y-3">
        {visibleResults.map((result) => (
          <li key={result.company.company_number}>
            <CompanyCard result={result} />
          </li>
        ))}
      </ul>

      {remaining > 0 && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((current) => current + PAGE_SIZE)}
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            Show {Math.min(PAGE_SIZE, remaining)} more companies
          </button>
        </div>
      )}
    </section>
  );
}

export default CompanyList;
