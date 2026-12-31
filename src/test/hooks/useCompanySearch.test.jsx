import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as searchService from '../../services/searchService.js';
import { useCompanySearch } from '../../hooks/useCompanySearch.js';

const sampleCompanies = [
  {
    company_number: 'U11111GJ2020PTC000001',
    name: 'Bluepeak Infra Private Limited',
    old_name: null,
    state: 'Gujarat',
    incorporated: '2020-01-10',
    status: 'Active',
    paid_up_capital_inr: 2500000,
  },
  {
    company_number: 'U22222GJ2018PTC000002',
    name: 'Bluepeak Logistics Limited',
    old_name: 'OldPeak Freight Pvt Ltd',
    state: 'Gujarat',
    incorporated: '2018-04-20',
    status: 'Strike Off',
    paid_up_capital_inr: 1000000,
  },
  {
    company_number: 'U33333MH2019PTC000003',
    name: 'Bluepeak Chemicals Private Limited',
    old_name: null,
    state: 'Maharashtra',
    incorporated: '2019-07-05',
    status: 'Active',
    paid_up_capital_inr: 5000000,
  },
  {
    company_number: 'U44444DL2021PLC000004',
    name: 'Apex Ventures India Limited',
    old_name: null,
    state: 'Delhi',
    incorporated: '2021-11-12',
    status: 'Amalgamated',
    paid_up_capital_inr: 8000000,
  },
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useCompanySearch', () => {
  it('generates sorted unique options and computes initial counts accurately', () => {
    const { result } = renderHook(() => useCompanySearch(sampleCompanies));

    expect(result.current.availableStates).toEqual([
      'Delhi',
      'Gujarat',
      'Maharashtra',
    ]);
    expect(result.current.availableStatuses).toEqual([
      'Active',
      'Amalgamated',
      'Strike Off',
    ]);
    expect(result.current.totalCompanies).toBe(4);
    expect(result.current.searchMatchCount).toBe(4);
    expect(result.current.filteredResultCount).toBe(4);
  });

  it('filters empty search by state and status', () => {
    const { result } = renderHook(() => useCompanySearch(sampleCompanies));

    act(() => {
      result.current.setSelectedState('Gujarat');
    });
    expect(result.current.searchMatchCount).toBe(4);
    expect(result.current.filteredResultCount).toBe(2);

    act(() => {
      result.current.setSelectedStatus('Active');
    });
    expect(result.current.filteredResultCount).toBe(1);
    expect(result.current.filteredResults[0].company.company_number).toBe(
      'U11111GJ2020PTC000001'
    );
  });

  it('combines query with filters, handles no-results, and preserves ranking', () => {
    const { result } = renderHook(() => useCompanySearch(sampleCompanies));

    act(() => {
      result.current.setQuery('Bluepeak');
    });
    expect(result.current.searchMatchCount).toBe(3);
    expect(result.current.filteredResultCount).toBe(3);

    act(() => {
      result.current.setSelectedState('Gujarat');
      result.current.setSelectedStatus('Active');
    });
    expect(result.current.searchMatchCount).toBe(3);
    expect(result.current.filteredResultCount).toBe(1);

    // Filtered-out case: query matches 3 companies, but none match Amalgamated
    act(() => {
      result.current.setSelectedStatus('Amalgamated');
    });
    expect(result.current.searchMatchCount).toBe(3);
    expect(result.current.filteredResultCount).toBe(0);
  });

  it('supports clearSearch, clearFilters, and clearAll independently', () => {
    const { result } = renderHook(() => useCompanySearch(sampleCompanies));

    act(() => {
      result.current.setQuery('Bluepeak');
      result.current.setSelectedState('Gujarat');
      result.current.setSelectedStatus('Active');
    });

    act(() => {
      result.current.clearSearch();
    });
    expect(result.current.query).toBe('');
    expect(result.current.selectedState).toBe('Gujarat');
    expect(result.current.selectedStatus).toBe('Active');

    act(() => {
      result.current.setQuery('Bluepeak');
      result.current.clearFilters();
    });
    expect(result.current.query).toBe('Bluepeak');
    expect(result.current.selectedState).toBe('');
    expect(result.current.selectedStatus).toBe('');

    act(() => {
      result.current.setSelectedState('Maharashtra');
      result.current.clearAll();
    });
    expect(result.current.query).toBe('');
    expect(result.current.selectedState).toBe('');
    expect(result.current.selectedStatus).toBe('');
  });

  it('does not rebuild the search engine (Fuse index) when query or filters change', () => {
    const engineSpy = vi.spyOn(searchService, 'createSearchEngine');
    const { result } = renderHook(() => useCompanySearch(sampleCompanies));

    expect(engineSpy).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.setQuery('Bluepeak');
    });
    act(() => {
      result.current.setSelectedState('Gujarat');
    });
    act(() => {
      result.current.setSelectedStatus('Active');
    });
    act(() => {
      result.current.clearFilters();
    });

    expect(engineSpy).toHaveBeenCalledTimes(1);
  });

  it('handles ranking preservation after filtering', () => {
    const { result } = renderHook(() => useCompanySearch(sampleCompanies));

    act(() => {
      result.current.setQuery('Bluepeak Logistics Limited');
    });
    expect(result.current.filteredResults[0].matchType).toBe(
      'exact-current-name'
    );

    act(() => {
      result.current.setSelectedState('Gujarat');
    });
    expect(result.current.filteredResults[0].matchType).toBe(
      'exact-current-name'
    );
    expect(result.current.filteredResults[0].company.company_number).toBe(
      'U22222GJ2018PTC000002'
    );
  });
});
