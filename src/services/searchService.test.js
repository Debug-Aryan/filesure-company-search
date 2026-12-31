import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import Papa from 'papaparse';
import {
  MAX_QUERY_LENGTH,
  normalizeCompanyNumber,
  normalizeText,
  sanitizeQuery,
} from './normalization.js';
import {
  MATCH_PRIORITY,
  createSearchEngine,
  searchCompanies,
} from './searchService.js';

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

const realCompanies = loadRealCompanies();
const realEngine = createSearchEngine(realCompanies);

const syntheticCompanies = [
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
    name: 'Alpha Horizon Foods Limited',
    old_name: 'Alpha Horizon Foods India',
    state: 'Gujarat',
    incorporated: '2022-07-01',
    status: 'Strike Off',
    paid_up_capital_inr: 500000,
  },
];

const syntheticEngine = createSearchEngine(syntheticCompanies);

describe('normalization utilities', () => {
  it('normalizes text case, unicode, punctuation, hyphens, and whitespace', () => {
    assert.equal(normalizeText('  Blue-Peak, Pvt. Ltd.!  '), 'blue peak pvt ltd');
    assert.equal(normalizeText('Café   &   Co.'), 'cafe co');
    assert.equal(normalizeText('A/B (India) - Holdings'), 'a b india holdings');
  });

  it('returns empty string for null, undefined, or non-string input', () => {
    assert.equal(normalizeText(null), '');
    assert.equal(normalizeText(undefined), '');
    assert.equal(normalizeText(12345), '');
    assert.equal(normalizeCompanyNumber(null), '');
    assert.equal(normalizeCompanyNumber(undefined), '');
    assert.equal(normalizeCompanyNumber(999), '');
  });

  it('normalizes company numbers to uppercase alphanumeric only', () => {
    assert.equal(
      normalizeCompanyNumber('  u63241-up 2023/ptc.100000 '),
      'U63241UP2023PTC100000'
    );
  });

  it('caps unusually long queries cleanly', () => {
    const oversized = `  ${'a'.repeat(MAX_QUERY_LENGTH + 150)}  `;
    assert.equal(sanitizeQuery(oversized).length, MAX_QUERY_LENGTH);
  });
});

describe('A. Company-name searches (real dataset)', () => {
  it('finds exact current company name and returns all duplicates', () => {
    const results = realEngine.search('Chandika Textiles Private Limited');
    assert.equal(results.length >= 3, true);
    assert.equal(results[0].matchType, 'exact-current-name');
    assert.equal(results[0].matchedField, 'name');
    assert.equal(results[0].score, 0);
    const exactMatches = results.filter((r) => r.matchType === 'exact-current-name');
    assert.equal(exactMatches.length, 3);
  });

  it('matches prefix, partial substring, capitalization, extra whitespace, and punctuation', () => {
    const prefix = realEngine.search('Bluepeak Infra');
    assert.ok(prefix.some((r) => r.matchType === 'prefix-current-name'));

    const partial = realEngine.search('Trading India');
    assert.ok(partial.some((r) => r.matchType === 'substring-current-name'));

    const messy = realEngine.search('   bluepeak,   infra---india  limited! ');
    assert.equal(messy[0].matchType, 'exact-current-name');
    assert.equal(messy[0].company.company_number, 'U26441RJ1988PLC100137');
  });
});

describe('B. Previous-name searches (real dataset)', () => {
  it('finds current company via exact old_name and preserves current display name', () => {
    const results = realEngine.search('Everline Foods Pvt Ltd');
    const hit = results.find(
      (r) => r.company.company_number === 'U91543WB1991PTC100411'
    );
    assert.ok(hit, 'Expected company U91543WB1991PTC100411 to match via old_name');
    assert.equal(hit.matchType, 'exact-previous-name');
    assert.equal(hit.matchedField, 'old_name');
    assert.equal(hit.matchedValue, 'Everline Foods Pvt Ltd');
    assert.equal(hit.company.name, 'Quillon Agro India Private Limited');
    assert.equal(hit.score, 0);
  });

  it('finds current company via substring old_name', () => {
    const results = realEngine.search('Harbourly Electricals');
    const hit = results.find(
      (r) => r.company.company_number === 'U16488TG1997PTC100685'
    );
    assert.ok(hit);
    assert.equal(hit.matchedField, 'old_name');
    assert.equal(hit.matchType, 'prefix-previous-name');
  });
});

describe('C. Fuzzy matching (controlled typos on real dataset)', () => {
  it('finds company with one deleted character', () => {
    const results = realEngine.search('Quilon Agro India Private Limited');
    const hit = results.find(
      (r) => r.company.company_number === 'U91543WB1991PTC100411'
    );
    assert.ok(hit);
    assert.equal(hit.matchType, 'fuzzy-current-name');
    assert.equal(hit.matchedField, 'name');
    assert.ok(hit.score > 0 && hit.score < 1);
  });

  it('finds company with one replaced character', () => {
    const results = realEngine.search('Bluepaak Infra India Limited');
    const hit = results.find(
      (r) => r.company.company_number === 'U26441RJ1988PLC100137'
    );
    assert.ok(hit);
    assert.equal(hit.matchType, 'fuzzy-current-name');
    assert.equal(results[0].company.company_number, 'U26441RJ1988PLC100137');
  });

  it('finds company with two swapped adjacent characters', () => {
    const results = realEngine.search('Suhyadriya Healthcare Private Limited');
    const hit = results.find(
      (r) => r.company.company_number === 'U17981RJ2009PTC100822'
    );
    assert.ok(hit);
    assert.equal(hit.matchType, 'fuzzy-current-name');
  });

  it('finds company via fuzzy typo in old_name as top result', () => {
    const results = realEngine.search('Evrline Foods Pvt Ltd');
    assert.equal(results[0].company.company_number, 'U91543WB1991PTC100411');
    assert.equal(results[0].matchType, 'fuzzy-previous-name');
    assert.equal(results[0].matchedField, 'old_name');
    assert.equal(results[0].matchedValue, 'Everline Foods Pvt Ltd');
    // Fuse applies field weights (0.3 on old_name) when computing the combined score,
    // so valid fuzzy-previous-name scores can exceed the per-key threshold (0.30).
    assert.ok(results[0].score >= 0 && results[0].score < 1);
  });

  it('finds short misspelled prefix like Blupeek without losing recall', () => {
    const results = realEngine.search('Blupeek');
    assert.equal(results.length, 25);
    assert.ok(results.every((r) => r.matchType.startsWith('fuzzy-')));
    assert.ok(
      results.some((r) => r.company.company_number === 'U26441RJ1988PLC100137')
    );
  });
});

describe('D. Company-number searches (real dataset)', () => {
  it('matches exact company number at highest priority', () => {
    const results = realEngine.search('U91543WB1991PTC100411');
    assert.equal(results.length, 1);
    assert.equal(results[0].matchType, 'exact-company-number');
    assert.equal(results[0].matchedField, 'company_number');
    assert.equal(results[0].score, 0);
  });

  it('matches lowercase and punctuated company numbers', () => {
    const results = realEngine.search('u91543 wb-1991 ptc 100411');
    assert.equal(results.length, 1);
    assert.equal(results[0].matchType, 'exact-company-number');
    assert.equal(results[0].company.company_number, 'U91543WB1991PTC100411');
  });

  it('matches partial company numbers without fuzzy matching', () => {
    const partial = realEngine.search('100411');
    assert.equal(partial.length, 1);
    assert.equal(partial[0].matchType, 'partial-company-number');
    assert.equal(partial[0].company.company_number, 'U91543WB1991PTC100411');

    // Single-digit typo in CIN must NOT fuzzy-match.
    const wrongCin = realEngine.search('U91543WB1991PTC100412');
    assert.equal(wrongCin.length, 0);
  });
});

describe('E. Edge cases', () => {
  it('returns empty array for empty or whitespace-only queries', () => {
    assert.deepEqual(realEngine.search(''), []);
    assert.deepEqual(realEngine.search('     \t\n  '), []);
    assert.deepEqual(realEngine.search(null), []);
  });

  it('disables fuzzy matching for 1-character and 2-character queries', () => {
    const oneChar = realEngine.search('z');
    assert.ok(oneChar.length > 0);
    assert.equal(
      oneChar.some((r) => r.matchType.startsWith('fuzzy-')),
      false
    );

    const twoChar = realEngine.search('up');
    assert.ok(twoChar.length > 0);
    assert.equal(
      twoChar.some((r) => r.matchType.startsWith('fuzzy-')),
      false
    );
  });

  it('handles very long queries safely without crashing', () => {
    const longQuery = 'Bluepeak '.repeat(200);
    const results = realEngine.search(longQuery);
    assert.ok(Array.isArray(results));
  });

  it('returns empty array when no company matches', () => {
    assert.deepEqual(realEngine.search('Zxqvbnm Unrelated Corp 987654'), []);
  });

  it('handles missing or empty datasets safely', () => {
    assert.deepEqual(searchCompanies([], 'Bluepeak'), []);
    assert.deepEqual(searchCompanies(null, 'Bluepeak'), []);
  });
});

describe('F. Ranking, deduplication, and multi-field matching', () => {
  it('ranks exact current name ahead of exact previous name', () => {
    const results = syntheticEngine.search('NovaTech Systems Private Limited');
    assert.equal(results.length, 3);
    assert.equal(results[0].matchType, 'exact-current-name');
    assert.equal(results[1].matchType, 'exact-current-name');
    assert.equal(results[2].matchType, 'exact-previous-name');
    assert.equal(results[2].company.company_number, 'U33333DL2019PTC000003');
  });

  it('deduplicates when a company matches both name and old_name', () => {
    const results = syntheticEngine.search('Alpha Horizon Foods');
    assert.equal(results.length, 1);
    assert.equal(results[0].matchType, 'prefix-current-name');
    assert.equal(results[0].matchedField, 'name');
  });

  it('ensures no duplicate company numbers appear in results across real dataset', () => {
    const results = realEngine.search('Bluepeak');
    const numbers = results.map((r) => r.company.company_number);
    assert.equal(numbers.length, new Set(numbers).size);
  });

  it('orders results monotonically by MATCH_PRIORITY and ascending Fuse score', () => {
    const results = realEngine.search('Chandka Textiles');
    assert.ok(results.length > 0);

    for (let i = 1; i < results.length; i += 1) {
      const prev = results[i - 1];
      const curr = results[i];
      const prevPriority = MATCH_PRIORITY[prev.matchType];
      const currPriority = MATCH_PRIORITY[curr.matchType];
      assert.ok(
        prevPriority <= currPriority,
        `Expected priority ${prevPriority} <= ${currPriority}`
      );
      if (prevPriority === currPriority) {
        assert.ok(prev.score <= curr.score);
      }
    }
  });
});
