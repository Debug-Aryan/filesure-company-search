import { FilterX, Search, SearchX } from 'lucide-react';

function EmptyState({
  variant = 'initial',
  query = '',
  selectedState = '',
  selectedStatus = '',
  onClearSearch,
  onClearFilters,
  onClearAll,
}) {
  if (variant === 'no-search-results') {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center sm:px-10">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <SearchX className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          No companies found.
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          No records matched{' '}
          <span className="font-medium text-slate-900 break-words">
            &ldquo;{query}&rdquo;
          </span>
          .
        </p>
        <ul className="mx-auto mt-5 max-w-sm space-y-1.5 text-left text-sm text-slate-600">
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
            Check the spelling.
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
            Try a shorter company name.
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
            Search using the company number.
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
            Try a previous company name.
          </li>
        </ul>
        {onClearSearch && (
          <button
            type="button"
            onClick={onClearSearch}
            className="mt-6 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            Clear search
          </button>
        )}
      </section>
    );
  }

  if (variant === 'filtered-out') {
    const activeFilterLabels = [
      selectedState && `State: ${selectedState}`,
      selectedStatus && `Status: ${selectedStatus}`,
    ].filter(Boolean);

    return (
      <section className="rounded-xl border border-amber-200 bg-white px-6 py-12 text-center sm:px-10">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
          <FilterX className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          No companies match these filters.
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          Try changing your selected state or company status
          {activeFilterLabels.length > 0
            ? ` (${activeFilterLabels.join(', ')})`
            : ''}
          .
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              Clear filters
            </button>
          )}
          {query && onClearAll && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              Clear all
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center sm:px-10">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
        <Search className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-slate-900">
        Your company search starts here.
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
        Enter a company name, previous name or company number to find a
        registered company.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
        <span className="rounded-md bg-slate-100 px-2.5 py-1">
          Company name
        </span>
        <span className="rounded-md bg-slate-100 px-2.5 py-1">
          Previous name
        </span>
        <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono">
          U63241UP2023PTC...
        </span>
      </div>
    </section>
  );
}

export default EmptyState;
