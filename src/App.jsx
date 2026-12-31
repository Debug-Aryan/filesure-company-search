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
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section aria-labelledby="search-heading" className="space-y-2">
          <p className="text-xs font-semibold tracking-widest text-blue-700 uppercase">
            Company Directory
          </p>
          <h1
            id="search-heading"
            className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
          >
            Find the right company.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Search registered companies by name, previous name or company number
            &mdash; even when the spelling isn&apos;t exact.
          </p>
        </section>

        <div className="mt-6 space-y-6">
          {loading && <LoadingState />}

          {!loading && error && <ErrorState message={error} onRetry={retry} />}

          {!loading && !error && (
            <>
              <section
                aria-label="Search and filter companies"
                className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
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
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {hasQuery && (
                        <span className="inline-flex max-w-full items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1 font-medium text-blue-800 ring-1 ring-inset ring-blue-600/20">
                          <span className="truncate">
                            Query: &ldquo;{query.trim()}&rdquo;
                          </span>
                          <button
                            type="button"
                            onClick={clearSearch}
                            aria-label="Remove search query"
                            className="shrink-0 rounded p-0.5 hover:bg-blue-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </span>
                      )}
                      {selectedState && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700 ring-1 ring-inset ring-slate-300">
                          State: {selectedState}
                          <button
                            type="button"
                            onClick={() => setSelectedState('')}
                            aria-label="Remove state filter"
                            className="rounded p-0.5 hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </span>
                      )}
                      {selectedStatus && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700 ring-1 ring-inset ring-slate-300">
                          Status: {selectedStatus}
                          <button
                            type="button"
                            onClick={() => setSelectedStatus('')}
                            aria-label="Remove status filter"
                            className="rounded p-0.5 hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </span>
                      )}
                    </div>

                    {hasQuery && hasFilters && (
                      <button
                        type="button"
                        onClick={clearAll}
                        className="text-xs font-medium text-slate-600 underline underline-offset-2 transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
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
