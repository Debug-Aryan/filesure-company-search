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
      <section className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          No companies found
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          No registered companies matched{' '}
          <span className="font-mono font-medium text-slate-800">{query}</span>.
          Check the spelling, try a shorter name, search by previous name, or
          verify the company number.
        </p>
        {onClearSearch && (
          <button
            type="button"
            onClick={onClearSearch}
            className="mt-5 inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
      <section className="rounded-2xl border border-amber-200 bg-amber-50/60 px-6 py-14 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <FilterX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          No companies match the active filters
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          Matching companies exist
          {query ? (
            <>
              {' '}
              for <span className="font-mono font-medium text-slate-800">{query}</span>
            </>
          ) : null}
          , but your current filter selection
          {activeFilterLabels.length > 0
            ? ` (${activeFilterLabels.join(', ')})`
            : ''}{' '}
          excludes all of them. Try clearing the filters to see those matches.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500/30"
            >
              Clear filters
            </button>
          )}
          {query && onClearAll && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              Clear all
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Search className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-slate-900">
        Start searching registered companies
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
        Enter a current name, previous name, or company number above, or choose
        a state or company status filter to browse matching records.
      </p>
    </section>
  );
}

export default EmptyState;
