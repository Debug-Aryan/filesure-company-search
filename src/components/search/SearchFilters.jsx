import { RotateCcw } from 'lucide-react';

function SearchFilters({
  states = [],
  statuses = [],
  selectedState = '',
  selectedStatus = '',
  onStateChange,
  onStatusChange,
  onClearFilters,
}) {
  const hasActiveFilters = selectedState !== '' || selectedStatus !== '';

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="state-filter-select"
            className="block text-xs font-medium text-slate-600"
          >
            State
          </label>
          <select
            id="state-filter-select"
            value={selectedState}
            onChange={(event) => onStateChange(event.target.value)}
            className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 ${
              selectedState
                ? 'border-blue-300 bg-blue-50/40 font-medium'
                : 'border-slate-300'
            }`}
          >
            <option value="">All States</option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="status-filter-select"
            className="block text-xs font-medium text-slate-600"
          >
            Company Status
          </label>
          <select
            id="status-filter-select"
            value={selectedStatus}
            onChange={(event) => onStatusChange(event.target.value)}
            className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 ${
              selectedStatus
                ? 'border-blue-300 bg-blue-50/40 font-medium'
                : 'border-slate-300'
            }`}
          >
            <option value="">All Statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters && onClearFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Clear filters
        </button>
      )}
    </div>
  );
}

export default SearchFilters;
