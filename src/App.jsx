import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Database,
  Loader2,
} from 'lucide-react';
import { useCompanies } from './hooks/useCompanies.js';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function StatCard({ label, value, tone = 'default' }) {
  const valueToneClass = {
    default: 'text-slate-900',
    success: 'text-emerald-700',
    danger: 'text-rose-700',
  }[tone];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-2 text-2xl font-semibold tracking-tight ${valueToneClass}`}>
        {value.toLocaleString('en-IN')}
      </p>
    </div>
  );
}

function App() {
  const { companies, loading, error, stats, validationErrors } = useCompanies();

  const distinctStates = new Set(companies.map((company) => company.state)).size;
  const distinctStatuses = new Set(companies.map((company) => company.status)).size;
  const previewCompanies = companies.slice(0, 5);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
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
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            Phase 2 Diagnostics
          </span>
        </header>

        {loading && (
          <section className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
            <Loader2
              className="h-8 w-8 animate-spin text-blue-600"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              Loading company dataset
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Fetching and validating records from <code>/companies.csv</code>...
            </p>
          </section>
        )}

        {!loading && error && (
          <section
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-base font-semibold">
                  Dataset could not be loaded
                </h2>
                <p className="mt-1 text-sm text-rose-800">{error}</p>
                <p className="mt-2 text-xs text-rose-700">
                  Ensure <code>public/companies.csv</code> is present and contains
                  the seven required columns.
                </p>
              </div>
            </div>
          </section>
        )}

        {!loading && !error && (
          <>
            <section
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
                validationErrors.length === 0
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              {validationErrors.length === 0 ? (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <AlertTriangle
                  className="h-5 w-5 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
              )}
              <span>
                {validationErrors.length === 0
                  ? `Dataset loaded successfully: all ${stats.validRecords.toLocaleString('en-IN')} records passed validation.`
                  : `Dataset loaded with ${stats.rejectedRecords.toLocaleString('en-IN')} rejected record(s). Review diagnostics below.`}
              </span>
            </section>

            <section
              aria-label="Dataset summary statistics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <StatCard label="Total CSV Records" value={stats.totalRows} />
              <StatCard
                label="Valid Records"
                value={stats.validRecords}
                tone="success"
              />
              <StatCard
                label="Rejected Records"
                value={stats.rejectedRecords}
                tone={stats.rejectedRecords > 0 ? 'danger' : 'default'}
              />
              <StatCard
                label="Records With Previous Names"
                value={stats.recordsWithOldNames}
              />
              <StatCard label="Distinct States" value={distinctStates} />
              <StatCard label="Distinct Statuses" value={distinctStatuses} />
            </section>

            {validationErrors.length > 0 && (
              <section className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-xs">
                <div className="border-b border-amber-200 bg-amber-50 px-6 py-4">
                  <h2 className="text-base font-semibold text-amber-900">
                    Validation Errors ({validationErrors.length})
                  </h2>
                  <p className="mt-0.5 text-sm text-amber-800">
                    Records that failed validation and were excluded from the
                    valid dataset.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-6 py-3">CSV Row</th>
                        <th className="px-6 py-3">Company Number</th>
                        <th className="px-6 py-3">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {validationErrors.map((item, idx) => (
                        <tr key={`${item.row}-${item.company_number ?? idx}`}>
                          <td className="whitespace-nowrap px-6 py-3 font-mono text-xs text-slate-700">
                            {item.row}
                          </td>
                          <td className="whitespace-nowrap px-6 py-3 font-mono text-xs text-slate-700">
                            {item.company_number ?? '—'}
                          </td>
                          <td className="px-6 py-3 text-slate-700">
                            {item.reason}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-semibold text-slate-900">
                  First Five Valid Records
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Temporary developer preview confirming parsed and normalized
                  fields.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="whitespace-nowrap px-4 py-3">
                        Company Number
                      </th>
                      <th className="whitespace-nowrap px-4 py-3">Name</th>
                      <th className="whitespace-nowrap px-4 py-3">
                        Previous Name
                      </th>
                      <th className="whitespace-nowrap px-4 py-3">State</th>
                      <th className="whitespace-nowrap px-4 py-3">
                        Incorporated
                      </th>
                      <th className="whitespace-nowrap px-4 py-3">Status</th>
                      <th className="whitespace-nowrap px-4 py-3 text-right">
                        Paid-up Capital
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {previewCompanies.map((company) => (
                      <tr
                        key={company.company_number}
                        className="hover:bg-slate-50/80"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-700">
                          {company.company_number}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {company.name}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {company.old_name ?? '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                          {company.state}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-700">
                          {company.incorporated}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                            {company.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs text-slate-700">
                          {currencyFormatter.format(company.paid_up_capital_inr)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default App;
