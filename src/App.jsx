import { X } from 'lucide-react';
import EmptyState from './components/common/EmptyState.jsx';
import ErrorState from './components/common/ErrorState.jsx';
import LoadingState from './components/common/LoadingState.jsx';
import CompanyList from './components/company/CompanyList.jsx';
import Footer from './components/layout/Footer.jsx';
import Header from './components/layout/Header.jsx';
import SearchBar from './components/search/SearchBar.jsx';
import SearchFilters from './components/search/SearchFilters.jsx';
import { useCompanies } from './hooks/useCompanies.js';
import { useCompanySearch } from './hooks/useCompanySearch.js';

function App() {
  const { companies, loading, error, retry } = useCompanies();
  const {
    query,
    setQuery,
    selectedState,
    setSelectedState,
    selectedStatus,
    setSelectedStatus,
    availableStates,
    availableStatuses,
    filteredResults,
    searchMatchCount,
    filteredResultCount,
    clearSearch,
    clearFilters,
    clearAll,
  } = useCompanySearch(companies);

  const hasQuery = query.trim().length > 0;
  const hasFilters = selectedState !== '' || selectedStatus !== '';
  const hasActiveCriteria = hasQuery || hasFilters;
  const listResetKey = `${query}|${selectedState}|${selectedStatus}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafb] text-slate-900">
      <Header />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-10 pb-8 sm:px-6 sm:pt-12 lg:px-8">
        <section
          aria-labelledby="search-heading"
          className="mx-auto max-w-2xl space-y-2.5 text-center"
        >
          <p className="text-xs font-semibold tracking-[0.14em] text-[#157364] uppercase">
            Company Directory
          </p>
          <h1
            id="search-heading"
            className="text-3xl font-bold tracking-tight text-slate-900 sm:text-[2.35rem] sm:leading-tight"
          >
            Find the right company.
          </h1>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            Search registered companies by name, previous name or company number
            &mdash; even when the spelling isn&apos;t exact.
          </p>
        </section>

        <div className="mt-8 space-y-7">
          {loading && <LoadingState />}

          {!loading && error && <ErrorState message={error} onRetry={retry} />}

          {!loading && !error && (
            <>
              <section
                aria-label="Search and filter companies"
                className="space-y-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.06)] sm:p-5"
              >
                <SearchBar
                  value={query}
                  onChange={setQuery}
                  onClear={clearSearch}
                />

                <SearchFilters
                  states={availableStates}
                  statuses={availableStatuses}
                  selectedState={selectedState}
                  selectedStatus={selectedStatus}
                  onStateChange={setSelectedState}
                  onStatusChange={setSelectedStatus}
                  onClearFilters={clearFilters}
                />

                {hasActiveCriteria && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                    {hasQuery && (
                      <span className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-slate-200/80 bg-[#edf2f4] px-2.5 py-1 text-xs">
                        <span className="truncate text-slate-500">
                          Query:{' '}
                          <span className="font-semibold text-slate-900">
                            {query.trim()}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={clearSearch}
                          aria-label="Remove search query"
                          className="shrink-0 rounded p-0.5 text-slate-500 transition-colors hover:bg-slate-300/60 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364]"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </span>
                    )}

                    {selectedState && (
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200/80 bg-[#edf2f4] px-2.5 py-1 text-xs">
                        <span className="text-slate-500">
                          State:{' '}
                          <span className="font-semibold text-slate-900">
                            {selectedState}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedState('')}
                          aria-label="Remove state filter"
                          className="rounded p-0.5 text-slate-500 transition-colors hover:bg-slate-300/60 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364]"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </span>
                    )}

                    {selectedStatus && (
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200/80 bg-[#edf2f4] px-2.5 py-1 text-xs">
                        <span className="text-slate-500">
                          Status:{' '}
                          <span className="font-semibold text-slate-900">
                            {selectedStatus}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedStatus('')}
                          aria-label="Remove status filter"
                          className="rounded p-0.5 text-slate-500 transition-colors hover:bg-slate-300/60 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364]"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </span>
                    )}

                    {hasQuery && hasFilters && (
                      <button
                        type="button"
                        onClick={clearAll}
                        className="ml-1.5 rounded-md px-1.5 py-0.5 text-xs font-medium text-slate-700 transition-colors hover:text-[#157364] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364]"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                )}
              </section>

              {!hasActiveCriteria && <EmptyState variant="initial" />}

              {hasActiveCriteria && filteredResultCount === 0 && (
                <EmptyState
                  variant={
                    searchMatchCount > 0 ? 'filtered-out' : 'no-search-results'
                  }
                  query={query.trim()}
                  selectedState={selectedState}
                  selectedStatus={selectedStatus}
                  onClearSearch={clearSearch}
                  onClearFilters={clearFilters}
                  onClearAll={clearAll}
                />
              )}

              {hasActiveCriteria && filteredResultCount > 0 && (
                <CompanyList
                  key={listResetKey}
                  results={filteredResults}
                  totalResults={filteredResultCount}
                  hasQuery={hasQuery}
                  hasFilters={hasFilters}
                />
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
