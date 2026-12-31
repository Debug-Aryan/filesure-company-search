import { describe, expect, it } from 'vitest';
import {
  MATCH_PRIORITY,
  createSearchEngine,
  searchCompanies,
} from '../../services/searchService.js';

const fixtures = [
  {
    company_number: 'U11111MH2020PTC000001',
    name: 'NovaTech Systems Private Limited',
    old_name: 'OldStar Labs Pvt Ltd',
    state: 'Maharashtra',
    incorporated: '2020-01-10',
    status: 'Active',
    paid_up_capital_inr: 1000000,
  },
  {
    company_number: 'U22222KA2021PTC000002',
    name: 'NovaTech Systems Private Limited',
    old_name: null,
    state: 'Karnataka',
    incorporated: '2021-05-15',
    status: 'Active',
    paid_up_capital_inr: 2000000,
  },
  {
    company_number: 'U33333DL2019PTC000003',
    name: 'Apex Ventures India Limited',
    old_name: 'NovaTech Systems Private Limited',
    state: 'Delhi',
    incorporated: '2019-03-20',
    status: 'Active',
    paid_up_capital_inr: 3000000,
  },
  {
    company_number: 'U44444GJ2022PTC000004',
    name: 'Quillon Agro India Private Limited',
    old_name: 'Everline Foods Pvt Ltd',
    state: 'Gujarat',
    incorporated: '2022-07-01',
    status: 'Strike Off',
    paid_up_capital_inr: 500000,
  },
  {
    company_number: 'U55555TN2018PLC000005',
    name: 'Sahyadriya Healthcare Private Limited',
    old_name: 'Alpha Horizon Foods India',
    state: 'Tamil Nadu',
    incorporated: '2018-11-12',
    status: 'Amalgamated',
    paid_up_capital_inr: 8000000,
  },
  {
    company_number: 'U66666WB2023PTC000006',
    name: 'Alpha Horizon Foods Limited',
    old_name: 'Alpha Horizon Foods India',
    state: 'West Bengal',
    incorporated: '2023-02-01',
    status: 'Under Liquidation',
    paid_up_capital_inr: 1500000,
  },
];

const engine = createSearchEngine(fixtures);

describe('searchService exact matching', () => {
  it('matches exact current name case-insensitively and preserves duplicate names', () => {
    const results = engine.search('novatech systems private limited');
    const exactCurrent = results.filter(
      (r) => r.matchType === 'exact-current-name'
    );
    expect(exactCurrent).toHaveLength(2);
    expect(exactCurrent[0].score).toBe(0);
    expect(exactCurrent[0].matchedField).toBe('name');
  });

  it('matches exact previous name and keeps current company name for display', () => {
    const results = engine.search('Everline Foods Pvt Ltd');
    expect(results[0]).toMatchObject({
      matchType: 'exact-previous-name',
      matchedField: 'old_name',
      matchedValue: 'Everline Foods Pvt Ltd',
      score: 0,
    });
    expect(results[0].company.name).toBe('Quillon Agro India Private Limited');
  });
});

describe('searchService partial matching', () => {
  it('supports current-name prefix and substring matches', () => {
    const prefix = engine.search('Quillon Agro');
    expect(prefix[0].matchType).toBe('prefix-current-name');

    const substring = engine.search('Ventures India');
    expect(substring[0].matchType).toBe('substring-current-name');
  });

  it('supports previous-name prefix and substring matches', () => {
    const prefix = engine.search('OldStar Labs');
    expect(prefix[0].matchType).toBe('prefix-previous-name');
    expect(prefix[0].matchedField).toBe('old_name');

    const substring = engine.search('Foods Pvt');
    expect(substring[0].matchType).toBe('substring-previous-name');
    expect(substring[0].matchedField).toBe('old_name');
  });
});

describe('searchService fuzzy matching', () => {
  it('finds company with one deleted character', () => {
    const results = engine.search('Quilon Agro India Private Limited');
    const hit = results.find(
      (r) => r.company.company_number === 'U44444GJ2022PTC000004'
    );
    expect(hit?.matchType).toBe('fuzzy-current-name');
    expect(hit?.score).toBeGreaterThan(0);
    expect(hit?.score).toBeLessThan(1);
  });

  it('finds company with one substituted character', () => {
    const results = engine.search('Apix Ventures India Limited');
    const hit = results.find(
      (r) => r.company.company_number === 'U33333DL2019PTC000003'
    );
    expect(hit?.matchType).toBe('fuzzy-current-name');
  });

  it('finds company with adjacent character transposition', () => {
    const results = engine.search('Suhyadriya Healthcare Private Limited');
    const hit = results.find(
      (r) => r.company.company_number === 'U55555TN2018PLC000005'
    );
    expect(hit?.matchType).toBe('fuzzy-current-name');
  });

  it('finds company via fuzzy typo in old_name', () => {
    const results = engine.search('Evrline Foods Pvt Ltd');
    expect(results[0].company.company_number).toBe('U44444GJ2022PTC000004');
    expect(results[0].matchType).toBe('fuzzy-previous-name');
    expect(results[0].matchedField).toBe('old_name');
  });
});

describe('searchService company-number matching', () => {
  it('matches exact, lowercase, and punctuated company numbers at rank 1', () => {
    for (const q of [
      'U44444GJ2022PTC000004',
      'u44444gj2022ptc000004',
      'u44444-gj 2022/ptc.000004',
    ]) {
      const results = engine.search(q);
      expect(results).toHaveLength(1);
      expect(results[0]).toMatchObject({
        matchType: 'exact-company-number',
        matchedField: 'company_number',
        score: 0,
      });
    }
  });

  it('supports partial company-number matches and never fuzzy-matches identifiers', () => {
    const partial = engine.search('000004');
    expect(partial).toHaveLength(1);
    expect(partial[0].matchType).toBe('partial-company-number');

    const incorrect = engine.search('U44444GJ2022PTC000099');
    expect(incorrect).toEqual([]);
  });
});

describe('searchService ranking and deduplication', () => {
  it('ranks exact current name ahead of exact previous name', () => {
    const results = engine.search('NovaTech Systems Private Limited');
    expect(results[0].matchType).toBe('exact-current-name');
    expect(results[1].matchType).toBe('exact-current-name');
    expect(results[2].matchType).toBe('exact-previous-name');
    expect(results[2].company.company_number).toBe('U33333DL2019PTC000003');
  });

  it('ranks exact match ahead of fuzzy matches and orders equal-priority scores ascending', () => {
    const results = engine.search('Apex Ventures India Limited');
    expect(results[0].matchType).toBe('exact-current-name');

    for (let i = 1; i < results.length; i += 1) {
      const prev = results[i - 1];
      const curr = results[i];
      expect(MATCH_PRIORITY[prev.matchType]).toBeLessThanOrEqual(
        MATCH_PRIORITY[curr.matchType]
      );
      if (MATCH_PRIORITY[prev.matchType] === MATCH_PRIORITY[curr.matchType]) {
        expect(prev.score).toBeLessThanOrEqual(curr.score);
      }
    }
  });

  it('deduplicates records matching both current and previous name', () => {
    const results = engine.search('Alpha Horizon Foods');
    const numbers = results.map((r) => r.company.company_number);
    expect(numbers).toHaveLength(new Set(numbers).size);
    const alpha = results.find(
      (r) => r.company.company_number === 'U66666WB2023PTC000006'
    );
    expect(alpha.matchType).toBe('prefix-current-name');
  });
});

describe('searchService edge cases', () => {
  it('returns empty array for empty or whitespace-only queries', () => {
    expect(engine.search('')).toEqual([]);
    expect(engine.search('    \t\n ')).toEqual([]);
    expect(engine.search(null)).toEqual([]);
  });

  it('disables fuzzy matching for 1-character and 2-character queries', () => {
    const oneChar = engine.search('a');
    expect(oneChar.some((r) => r.matchType.startsWith('fuzzy-'))).toBe(false);

    const twoChar = engine.search('ag');
    expect(twoChar.some((r) => r.matchType.startsWith('fuzzy-'))).toBe(false);
  });

  it('handles very long queries and no-match queries safely', () => {
    expect(Array.isArray(engine.search('NovaTech '.repeat(200)))).toBe(true);
    expect(engine.search('Zxqvbnm Nonexistent Corp 98765')).toEqual([]);
  });

  it('handles null old_name and empty datasets safely', () => {
    expect(searchCompanies([], 'NovaTech')).toEqual([]);
    expect(searchCompanies(null, 'NovaTech')).toEqual([]);
    const hit = engine
      .search('NovaTech Systems Private Limited')
      .find((r) => r.company.company_number === 'U22222KA2021PTC000002');
    expect(hit.company.old_name).toBeNull();
  });
});
