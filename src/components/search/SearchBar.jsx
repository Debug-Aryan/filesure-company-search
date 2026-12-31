import { Search, X } from 'lucide-react';

function SearchBar({
  id = 'company-search-input',
  value,
  onChange,
  onClear,
  placeholder = 'Search by company name, previous name or company number...',
}) {
  return (
    <div className="w-full">
      <label htmlFor={id} className="sr-only">
        Search by company name, previous name or company number
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id={id}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck="false"
          className="w-full rounded-lg border border-slate-300 bg-white py-3.5 pr-11 pl-12 text-base text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400 focus:border-blue-700 focus:outline-none focus:ring-3 focus:ring-blue-700/15"
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchBar;
