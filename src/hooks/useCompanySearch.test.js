import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import Papa from 'papaparse';
import {
  ALL_FILTER_VALUE,
  applyCompanyFilters,
  getFilterOptions,
} from './useCompanySearch.js';
import { MATCH_PRIORITY, createSearchEngine } from '../services/searchService.js';

function loadRealCompanies() {
  const csvPath = path.resolve(process.cwd(), 'public', 'companies.csv');
  const csvText = fs.readFileSync(csvPath, 'utf8');
  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
    transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
  });

  return parsed.data.map((row) => ({
    company_number: row.company_number.trim(),
    name: row.name.trim(),
    old_name: row.old_name.trim() === '' ? null : row.old_name.trim(),
    state: row.state.trim(),
    incorporated: row.incorporated.trim(),
    status: row.status.trim(),
    paid_up_capital_inr: Number(row.paid_up_capital_inr.trim()),
  }));
}

function wrapCompanies(companies) {
  return companies.map((company) => ({
    company,
    matchType: null,
    matchedField: null,
    matchedValue: null,
    score: 0,
  }));
}

const realCompanies = loadRealCompanies();
const realEngine = createSearchEngine(realCompanies);
const wrappedAll = wrapCompanies(realCompanies);

describe('getFilterOptions', () => {
  it('generates sorted unique non-empty states and statuses from the dataset', () => {
    const states = getFilterOptions(realCompanies, 'state');
    const statuses = getFilterOptions(realCompanies, 'status');

    assert.equal(states.length, 10);
    assert.deepEqual(states, [...states].sort((a, b) => a.localeCompare(b)));
    assert.equal(statuses.length, 4);
    assert.deepEqual(statuses, [...statuses].sort((a, b) => a.localeCompare(b)));
  });

  it('ignores empty, whitespace-only, duplicate and non-string values', () => {
    const sample = [
      { state: 'Maharashtra' },
      { state: '  Gujarat  ' },
      { state: '' },
      { state: '   ' },
      { state: null },
      { state: 'Gujarat' },
      { state: 123 },
    ];
    assert.deepEqual(getFilterOptions(sample, 'state'), ['Gujarat', 'Maharashtra']);
    assert.deepEqual(getFilterOptions([], 'state'), []);
    assert.deepEqual(getFilterOptions(null, 'state'), []);
  });
});

describe('A. State filter', () => {
  it('filters to Gujarat, updates to Maharashtra, and resets with All States', () => {
    const gujarat = applyCompanyFilters(wrappedAll, 'Gujarat', ALL_FILTER_VALUE);
    assert.ok(gujarat.length > 0);
    assert.ok(gujarat.every((item) => item.company.state === 'Gujarat'));

    const maharashtra = applyCompanyFilters(wrappedAll, 'Maharashtra', ALL_FILTER_VALUE);
    assert.ok(maharashtra.length > 0);
    assert.ok(maharashtra.every((item) => item.company.state === 'Maharashtra'));

    const reset = applyCompanyFilters(wrappedAll, ALL_FILTER_VALUE, ALL_FILTER_VALUE);
    assert.equal(reset.length, 600);
  });
});

describe('B. Status filter', () => {
  it('filters to Active, updates to Strike Off, and resets with All Statuses', () => {
    const active = applyCompanyFilters(wrappedAll, ALL_FILTER_VALUE, 'Active');
    assert.ok(active.length > 0);
    assert.ok(active.every((item) => item.company.status === 'Active'));

    const strikeOff = applyCompanyFilters(wrappedAll, ALL_FILTER_VALUE, 'Strike Off');
    assert.ok(strikeOff.length > 0);
    assert.ok(strikeOff.every((item) => item.company.status === 'Strike Off'));

    const reset = applyCompanyFilters(wrappedAll, ALL_FILTER_VALUE, ALL_FILTER_VALUE);
    assert.equal(reset.length, 600);
  });
});

describe('C & D. Combined search + filters and empty-search filtering', () => {
  it('combines search query with state and status filters cleanly', () => {
    const searchResults = realEngine.search('Bluepeak');
    const filtered = applyCompanyFilters(searchResults, 'Gujarat', 'Active');

    assert.ok(filtered.length > 0);
    assert.ok(filtered.length <= searchResults.length);
    assert.ok(
      filtered.every(
        (item) => item.company.state === 'Gujarat' && item.company.status === 'Active'
      )
    );
  });

  it('supports empty search query with state and status filters', () => {
    const gujaratOnly = applyCompanyFilters(wrappedAll, 'Gujarat', ALL_FILTER_VALUE);
    const activeGujarat = applyCompanyFilters(wrappedAll, 'Gujarat', 'Active');

    assert.equal(wrappedAll.length, 600);
    assert.ok(gujaratOnly.length > 0 && gujaratOnly.length < 600);
    assert.ok(activeGujarat.length > 0 && activeGujarat.length <= gujaratOnly.length);
    assert.ok(
      activeGujarat.every(
        (item) => item.company.state === 'Gujarat' && item.company.status === 'Active'
      )
    );
  });

  it('preserves zero-match filtered-out state when query matches other states', () => {
    const searchResults = realEngine.search('U91543WB1991PTC100411');
    assert.equal(searchResults.length, 1);
    assert.equal(searchResults[0].company.state, 'West Bengal');

    const filteredOut = applyCompanyFilters(searchResults, 'Gujarat', ALL_FILTER_VALUE);
    assert.equal(filteredOut.length, 0);
  });
});

describe('F & G. Ranking preservation, deduplication, and immutability', () => {
  it('preserves search engine priority order and Fuse score ordering after filtering', () => {
    const searchResults = realEngine.search('Chandka Textiles');
    const filtered = applyCompanyFilters(searchResults, ALL_FILTER_VALUE, 'Active');

    assert.ok(filtered.length > 0);
    for (let i = 1; i < filtered.length; i += 1) {
      const prev = filtered[i - 1];
      const curr = filtered[i];
      const prevPriority = MATCH_PRIORITY[prev.matchType];
      const currPriority = MATCH_PRIORITY[curr.matchType];
      assert.ok(prevPriority <= currPriority);
      if (prevPriority === currPriority) {
        assert.ok(prev.score <= curr.score);
      }
    }

    const ids = filtered.map((item) => item.company.company_number);
    assert.equal(ids.length, new Set(ids).size);
  });

  it('does not mutate search results or original company records', () => {
    const searchResults = realEngine.search('Everline Foods Pvt Ltd');
    const snapshot = JSON.stringify(searchResults);

    applyCompanyFilters(searchResults, 'West Bengal', 'Active');
    applyCompanyFilters(searchResults, 'Gujarat', 'Strike Off');

    assert.equal(JSON.stringify(searchResults), snapshot);
  });
});
