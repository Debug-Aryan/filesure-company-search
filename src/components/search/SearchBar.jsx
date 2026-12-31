import { Search, X } from 'lucide-react';

function SearchBar({
  id = 'company-search-input',
  value,
  onChange,
  onClear,
  onSubmit,
  placeholder = 'Search by company name, previous name or company number...',
}) {
  function handleSubmit(event) {
    event.preventDefault();
    onSubmit?.(value);
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full items-center gap-2.5">
      <div className="relative flex-1">
        <label htmlFor={id} className="sr-only">
          Search by company name, previous name or company number
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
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
          className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-[#157364] focus:outline-none focus:ring-3 focus:ring-[#157364]/15 sm:text-[15px]"
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <button
        type="submit"
        className="shrink-0 rounded-lg bg-[#157364] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#105c50] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364] focus-visible:ring-offset-2 sm:text-[15px]"
      >
        Search
      </button>
    </form>
  );
}

export default SearchBar;
