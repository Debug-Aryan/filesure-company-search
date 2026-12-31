import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  formatCurrencyINR,
  formatIncorporationDate,
  getMatchDisplayInfo,
} from './formatters.js';

describe('formatCurrencyINR', () => {
  it('formats INR amounts with Indian digit grouping', () => {
    assert.equal(formatCurrencyINR(2500000), '₹25,00,000');
    assert.equal(formatCurrencyINR(12000000), '₹1,20,00,000');
    assert.equal(formatCurrencyINR(0), '₹0');
  });

  it('returns em dash for invalid amounts', () => {
    assert.equal(formatCurrencyINR(NaN), '—');
    assert.equal(formatCurrencyINR(null), '—');
    assert.equal(formatCurrencyINR(undefined), '—');
  });
});

describe('formatIncorporationDate', () => {
  it('formats YYYY-MM-DD dates cleanly without timezone shifts', () => {
    assert.equal(formatIncorporationDate('2015-03-12'), '12 Mar 2015');
    assert.equal(formatIncorporationDate('2023-07-22'), '22 Jul 2023');
    assert.equal(formatIncorporationDate('2020-01-01'), '1 Jan 2020');
    assert.equal(formatIncorporationDate('1999-12-31'), '31 Dec 1999');
  });

  it('handles missing or non-ISO values safely', () => {
    assert.equal(formatIncorporationDate(null), '—');
    assert.equal(formatIncorporationDate('invalid-date'), 'invalid-date');
  });
});

describe('getMatchDisplayInfo', () => {
  it('maps match types to user-friendly labels without raw Fuse scores', () => {
    assert.equal(getMatchDisplayInfo('exact-current-name').label, 'Exact match');
    assert.equal(
      getMatchDisplayInfo('exact-company-number').label,
      'Exact company number match'
    );
    assert.equal(
      getMatchDisplayInfo('exact-previous-name').label,
      'Previous-name match'
    );
    assert.equal(getMatchDisplayInfo('fuzzy-current-name').label, 'Fuzzy match');
    assert.equal(
      getMatchDisplayInfo('fuzzy-previous-name').label,
      'Previous-name fuzzy match'
    );
    assert.equal(getMatchDisplayInfo(null), null);
    assert.equal(getMatchDisplayInfo('unknown-type'), null);
  });
});
