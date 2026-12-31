import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EXPECTED_HEADERS,
  loadCompanies,
} from '../../services/companyService.js';
import { createMockXHR } from '../helpers/mockXhr.js';

const HEADER = EXPECTED_HEADERS.join(',');

function stubCsvResponses(responses) {
  vi.stubGlobal('XMLHttpRequest', createMockXHR(responses));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('companyService.loadCompanies', () => {
  it('parses and normalizes valid CSV records including trimming and BOM stripping', async () => {
    const csv = [
      `\uFEFF${HEADER}`,
      '  U10001MH2020PTC000001  ,  Alpha Systems Pvt Ltd  ,  Old Alpha  , Maharashtra , 2024-02-29 , Active , 2500000 ',
      'U10002KA2015PLC000002,Beta Infra Limited,,Karnataka,2015-03-12,Amalgamated,0',
      '',
    ].join('\n');

    stubCsvResponses({ '/valid.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/valid.csv');

    expect(result.stats).toEqual({
      totalRows: 2,
      validRecords: 2,
      rejectedRecords: 0,
      recordsWithOldNames: 1,
    });
    expect(result.errors).toEqual([]);
    expect(result.companies[0]).toEqual({
      company_number: 'U10001MH2020PTC000001',
      name: 'Alpha Systems Pvt Ltd',
      old_name: 'Old Alpha',
      state: 'Maharashtra',
      incorporated: '2024-02-29',
      status: 'Active',
      paid_up_capital_inr: 2500000,
    });
    expect(result.companies[1].old_name).toBeNull();
    expect(result.companies[1].paid_up_capital_inr).toBe(0);
  });

  it('rejects when required CSV headers are missing', async () => {
    const csv = ['company_number,name,state', 'U1,Alpha,Maharashtra'].join('\n');
    stubCsvResponses({ '/missing-headers.csv': { status: 200, body: csv } });

    await expect(loadCompanies('/missing-headers.csv')).rejects.toThrow(
      /Missing required columns:.*old_name.*incorporated.*status.*paid_up_capital_inr/
    );
  });

  it('rejects SPA HTML fallback responses returned with HTTP 200', async () => {
    stubCsvResponses({
      '/spa-fallback.csv': {
        status: 200,
        body: '<!doctype html><html><body><div id="root"></div></body></html>',
      },
    });

    await expect(loadCompanies('/spa-fallback.csv')).rejects.toThrow(
      /Invalid CSV header structure/
    );
  });

  it('rejects records with missing company name', async () => {
    const csv = [
      HEADER,
      'U10001MH2020PTC000001,   ,,Maharashtra,2020-01-15,Active,100000',
    ].join('\n');

    stubCsvResponses({ '/missing-name.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/missing-name.csv');

    expect(result.stats.validRecords).toBe(0);
    expect(result.stats.rejectedRecords).toBe(1);
    expect(result.errors[0]).toMatchObject({
      row: 2,
      company_number: 'U10001MH2020PTC000001',
    });
    expect(result.errors[0].reason).toContain('Missing or empty name');
  });

  it('rejects records with missing company number', async () => {
    const csv = [
      HEADER,
      ',Alpha Pvt Ltd,,Maharashtra,2020-01-15,Active,100000',
    ].join('\n');

    stubCsvResponses({ '/missing-number.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/missing-number.csv');

    expect(result.stats.rejectedRecords).toBe(1);
    expect(result.errors[0]).toMatchObject({
      row: 2,
      company_number: null,
    });
    expect(result.errors[0].reason).toContain('Missing or empty company_number');
  });

  it('rejects invalid incorporation date formats', async () => {
    const csv = [
      HEADER,
      'U1,Bad Format,,Delhi,2023-2-5,Active,100',
      'U2,Slash Format,,Delhi,2023/02/05,Active,100',
    ].join('\n');

    stubCsvResponses({ '/bad-date.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/bad-date.csv');

    expect(result.stats.validRecords).toBe(0);
    expect(result.stats.rejectedRecords).toBe(2);
    expect(result.errors[0].reason).toContain('Invalid incorporated date');
    expect(result.errors[1].reason).toContain('Invalid incorporated date');
  });

  it('rejects impossible calendar dates such as non-leap Feb 29 and month 13', async () => {
    const csv = [
      HEADER,
      'U1,Non Leap,,Delhi,2023-02-29,Active,100',
      'U2,Month 13,,Delhi,2023-13-01,Active,100',
      'U3,April 31,,Delhi,2023-04-31,Active,100',
    ].join('\n');

    stubCsvResponses({ '/impossible-date.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/impossible-date.csv');

    expect(result.stats.validRecords).toBe(0);
    expect(result.stats.rejectedRecords).toBe(3);
    result.errors.forEach((err) => {
      expect(err.reason).toContain('Invalid incorporated date');
    });
  });

  it('rejects invalid non-numeric, infinite, and empty paid-up capital', async () => {
    const csv = [
      HEADER,
      'U1,Text Cap,,Delhi,2023-02-05,Active,not-a-number',
      'U2,Inf Cap,,Delhi,2023-02-05,Active,Infinity',
      'U3,Blank Cap,,Delhi,2023-02-05,Active,',
    ].join('\n');

    stubCsvResponses({ '/bad-capital.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/bad-capital.csv');

    expect(result.stats.validRecords).toBe(0);
    expect(result.stats.rejectedRecords).toBe(3);
    expect(result.errors[0].reason).toContain('Invalid paid_up_capital_inr');
    expect(result.errors[1].reason).toContain('Invalid paid_up_capital_inr');
    expect(result.errors[2].reason).toContain('Missing or empty paid_up_capital_inr');
  });

  it('rejects negative paid-up capital', async () => {
    const csv = [
      HEADER,
      'U1,Negative Cap,,Delhi,2023-02-05,Active,-500',
    ].join('\n');

    stubCsvResponses({ '/neg-capital.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/neg-capital.csv');

    expect(result.stats.validRecords).toBe(0);
    expect(result.stats.rejectedRecords).toBe(1);
    expect(result.errors[0].reason).toContain('Invalid paid_up_capital_inr');
  });

  it('rejects duplicate company numbers (case-insensitive)', async () => {
    const csv = [
      HEADER,
      'U10001MH2020PTC000001,First Co,,Maharashtra,2020-01-01,Active,100',
      'u10001mh2020ptc000001,Duplicate Co,,Delhi,2021-01-01,Active,200',
    ].join('\n');

    stubCsvResponses({ '/dup-num.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/dup-num.csv');

    expect(result.stats.validRecords).toBe(1);
    expect(result.stats.rejectedRecords).toBe(1);
    expect(result.errors[0].row).toBe(3);
    expect(result.errors[0].reason).toContain('Duplicate company_number');
  });

  it('preserves valid records that share the same company name', async () => {
    const csv = [
      HEADER,
      'U10001MH2020PTC000001,Shared Name Private Limited,,Maharashtra,2020-01-01,Active,100',
      'U10002KA2021PTC000002,Shared Name Private Limited,,Karnataka,2021-01-01,Active,200',
    ].join('\n');

    stubCsvResponses({ '/dup-name.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/dup-name.csv');

    expect(result.stats.validRecords).toBe(2);
    expect(result.stats.rejectedRecords).toBe(0);
  });

  it('converts empty or whitespace-only old_name to null', async () => {
    const csv = [
      HEADER,
      'U1,Company A,,Maharashtra,2020-01-01,Active,100',
      'U2,Company B,   ,Karnataka,2021-01-01,Active,200',
    ].join('\n');

    stubCsvResponses({ '/old-name.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/old-name.csv');

    expect(result.companies[0].old_name).toBeNull();
    expect(result.companies[1].old_name).toBeNull();
    expect(result.stats.recordsWithOldNames).toBe(0);
  });

  it('rejects when the CSV file is missing (HTTP 404)', async () => {
    stubCsvResponses({});

    await expect(loadCompanies('/missing.csv')).rejects.toThrow(
      /Failed to load dataset from "\/missing\.csv"/
    );
  });

  it('surfaces malformed CSV rows with field-count mismatches as rejected records', async () => {
    const csv = [
      HEADER,
      'U1,Good Row,,Maharashtra,2020-01-01,Active,100',
      'U2,Too Few Fields',
    ].join('\n');

    stubCsvResponses({ '/malformed.csv': { status: 200, body: csv } });
    const result = await loadCompanies('/malformed.csv');

    expect(result.stats.validRecords).toBe(1);
    expect(result.stats.rejectedRecords).toBe(1);
    expect(result.errors[0].row).toBe(3);
    expect(result.errors[0].company_number).toBe('U2');
    expect(result.errors[0].reason.length).toBeGreaterThan(0);
  });
});
