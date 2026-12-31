import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as companyService from '../../services/companyService.js';
import { useCompanies } from '../../hooks/useCompanies.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useCompanies', () => {
  it('starts in loading state and transitions to loaded with companies and validation errors', async () => {
    const sampleCompanies = [
      {
        company_number: 'U10001MH2020PTC000001',
        name: 'Alpha Systems Private Limited',
        old_name: null,
        state: 'Maharashtra',
        incorporated: '2020-01-10',
        status: 'Active',
        paid_up_capital_inr: 2500000,
      },
    ];
    const sampleErrors = [
      {
        row: 3,
        company_number: 'U2',
        reason: 'Missing or empty name',
      },
    ];
    const sampleStats = {
      totalRows: 2,
      validRecords: 1,
      rejectedRecords: 1,
      recordsWithOldNames: 0,
    };

    let resolveLoad;
    vi.spyOn(companyService, 'loadCompanies').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLoad = resolve;
        })
    );

    const { result } = renderHook(() => useCompanies());

    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeNull();
    expect(result.current.companies).toEqual([]);

    await act(async () => {
      resolveLoad({
        companies: sampleCompanies,
        stats: sampleStats,
        errors: sampleErrors,
      });
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.companies).toHaveLength(1);
    expect(result.current.stats).toEqual(sampleStats);
    expect(result.current.validationErrors).toEqual(sampleErrors);
  });

  it('transitions to error state on failure and supports retry', async () => {
    const spy = vi
      .spyOn(companyService, 'loadCompanies')
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce({
        companies: [
          {
            company_number: 'U10001GJ2020PTC000001',
            name: 'Recovered Corp',
            old_name: null,
            state: 'Gujarat',
            incorporated: '2020-05-01',
            status: 'Active',
            paid_up_capital_inr: 100000,
          },
        ],
        stats: {
          totalRows: 1,
          validRecords: 1,
          rejectedRecords: 0,
          recordsWithOldNames: 0,
        },
        errors: [],
      });

    const { result } = renderHook(() => useCompanies());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Network unavailable');
    expect(result.current.companies).toEqual([]);

    await act(async () => {
      result.current.retry();
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(spy).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
    expect(result.current.companies).toHaveLength(1);
  });
});
