import CustomDropdown from '../common/CustomDropdown.jsx';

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
    <div className="flex flex-wrap items-center gap-2.5">
      <CustomDropdown
        id="state-filter-select"
        label="State"
        value={selectedState}
        options={states}
        placeholder="All States"
        onChange={onStateChange}
        minMenuWidth="min-w-[210px]"
      />

      <CustomDropdown
        id="status-filter-select"
        label="Company Status"
        value={selectedStatus}
        options={statuses}
        placeholder="All Statuses"
        onChange={onStatusChange}
        minMenuWidth="min-w-[220px]"
      />

      {hasActiveFilters && onClearFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="ml-1 inline-flex items-center rounded-md px-2 py-1.5 text-sm font-medium text-[#157364] transition-colors hover:bg-[#edf6f4] hover:text-[#0f5c50] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#157364]"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export default SearchFilters;
