import {
  AlertCircle,
  Building2,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { useCompanies } from './hooks/useCompanies.js';
import { useCompanySearch } from './hooks/useCompanySearch.js';

const MAX_DISPLAYED_RESULTS = 100;

const MATCH_BADGE_STYLES = {
  'exact-company-number': 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  'partial-company-number': 'bg-slate-100 text-slate-700 ring-slate-500/20',
  'exact-current-name': 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  'exact-previous-name': 'bg-teal-50 text-teal-700 ring-teal-600/20',
  'prefix-current-name': 'bg-blue-50 text-blue-700 ring-blue-600/20',
  'prefix-previous-name': 'bg-cyan-50 text-cyan-700 ring-cyan-600/20',
  'substring-current-name': 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'substring-previous-name': 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'fuzzy-current-name': 'bg-amber-50 text-amber-800 ring-amber-600/20',
  'fuzzy-previous-name': 'bg-orange-50 text-orange-800 ring-orange-600/20',
};

function isFuzzyMatch(matchType) {
  return matchType.startsWith('fuzzy-');
}

function App() {
  const { companies, loading, error } = useCompanies();
  const { query, setQuery, results, searchCount, clearSearch } =
    useCompanySearch(companies);

  const hasQuery = query.trim().length > 0;
  const visibleResults = results.slice(0, MAX_DISPLAYED_RESULTS);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-600/15">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                FileSure Company Search
              </h1>
              <p className="text-sm text-slate-600">
                Find registered companies with confidence.
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
            Phase 3 Search Engine Harness
          </span>
        </header>

        {loading && (
          <section className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
            <Loader2
              className="h-8 w-8 animate-spin text-blue-600"
              aria-hidden="true"
            />
            <p className="mt-4 text-sm font-medium text-slate-700">
              Loading company dataset...
            </p>
          </section>
        )}

        {!loading && error && (
          <section
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900 shadow-xs"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-semibold">
                Dataset could not be loaded
              </h2>
              <p className="mt-1 text-sm text-rose-800">{error}</p>
            </div>
          </section>
        )}

        {!loading && !error && (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <label
                htmlFor="company-search-input"
                className="block text-sm font-medium text-slate-700"
              >
                Search by company name, previous name, or company number
              </label>
              <div className="relative mt-2">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="company-search-input"
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try: Bluepeak, Everline Foods, Chandka, or U91543WB1991PTC100411"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pr-10 pl-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {query && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 ring-1 ring-inset ring-slate-200">
                  <dt className="text-xs font-medium text-slate-500">
                    Total Companies
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {companies.length.toLocaleString('en-IN')}
                  </dd>
                </div>
                <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 ring-1 ring-inset ring-slate-200">
                  <dt className="text-xs font-medium text-slate-500">
                    Current Query
                  </dt>
                  <dd className="mt-0.5 truncate font-mono text-xs text-slate-800">
                    {hasQuery ? query : '—'}
                  </dd>
                </div>
                <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 ring-1 ring-inset ring-slate-200">
                  <dt className="text-xs font-medium text-slate-500">
                    Matching Records
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {searchCount.toLocaleString('en-IN')}
                  </dd>
                </div>
              </dl>
            </section>

            {!hasQuery && (
              <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
                Enter a company name, previous name, or company number above to
                inspect search results and match metadata.
              </section>
            )}

            {hasQuery && searchCount === 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-600 shadow-xs">
                No companies matched <span className="font-mono">{query}</span>.
              </section>
            )}

            {hasQuery && searchCount > 0 && (
              <section className="space-y-3">
                {searchCount > MAX_DISPLAYED_RESULTS && (
                  <p className="text-xs text-slate-500">
                    Showing the top {MAX_DISPLAYED_RESULTS} of{' '}
                    {searchCount.toLocaleString('en-IN')} matching records.
                  </p>
                )}

                <ul className="space-y-3">
                  {visibleResults.map((result) => {
                    const { company, matchType, matchedField, score } = result;
                    const fuzzy = isFuzzyMatch(matchType);
                    const badgeStyle =
                      MATCH_BADGE_STYLES[matchType] ??
                      'bg-slate-100 text-slate-700 ring-slate-500/20';

                    return (
                      <li
                        key={company.company_number}
                        className={`rounded-xl border bg-white p-4 shadow-xs ${
                          fuzzy ? 'border-amber-200' : 'border-slate-200'
                        }`}
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <h2 className="text-base font-semibold text-slate-900">
                              {company.name}
                            </h2>
                            <p className="mt-0.5 font-mono text-xs text-slate-600">
                              {company.company_number}
                            </p>
                            {company.old_name && (
                              <p className="mt-1 text-sm text-slate-600">
                                Formerly:{' '}
                                <span className="font-medium text-slate-700">
                                  {company.old_name}
                                </span>
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeStyle}`}
                            >
                              {matchType}
                            </span>
                            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                              field: {matchedField}
                            </span>
                            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs text-slate-700">
                              {fuzzy
                                ? `Fuse score: ${score.toFixed(4)}`
                                : 'Direct match'}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default App;
