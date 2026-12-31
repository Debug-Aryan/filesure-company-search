import { Activity, MapPin } from 'lucide-react';

function SearchFilters({
  states = [],
  statuses = [],
  selectedState = '',
  selectedStatus = '',
  onStateChange,
  onStatusChange,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label
          htmlFor="state-filter-select"
          className="flex items-center gap-1.5 text-sm font-medium text-slate-700"
        >
          <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
          State
        </label>
        <select
          id="state-filter-select"
          value={selectedState}
          onChange={(event) => onStateChange(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
          className="flex items-center gap-1.5 text-sm font-medium text-slate-700"
        >
          <Activity className="h-4 w-4 text-slate-400" aria-hidden="true" />
          Company Status
        </label>
        <select
          id="status-filter-select"
          value={selectedStatus}
          onChange={(event) => onStatusChange(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
  );
}

export default SearchFilters;
