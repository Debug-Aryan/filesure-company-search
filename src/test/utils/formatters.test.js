import { describe, expect, it } from 'vitest';
import {
  formatCurrencyINR,
  formatIncorporationDate,
  getMatchDisplayInfo,
} from '../../utils/formatters.js';

describe('formatCurrencyINR', () => {
  it('formats INR amounts with Indian digit grouping', () => {
    expect(formatCurrencyINR(2500000)).toBe('₹25,00,000');
    expect(formatCurrencyINR(12000000)).toBe('₹1,20,00,000');
    expect(formatCurrencyINR(0)).toBe('₹0');
  });

  it('returns em dash for invalid amounts', () => {
    expect(formatCurrencyINR(NaN)).toBe('—');
    expect(formatCurrencyINR(null)).toBe('—');
    expect(formatCurrencyINR(undefined)).toBe('—');
  });
});

describe('formatIncorporationDate', () => {
  it('formats YYYY-MM-DD dates cleanly without timezone shifts', () => {
    expect(formatIncorporationDate('2015-03-12')).toBe('12 Mar 2015');
    expect(formatIncorporationDate('2023-07-22')).toBe('22 Jul 2023');
    expect(formatIncorporationDate('2020-01-01')).toBe('1 Jan 2020');
    expect(formatIncorporationDate('1999-12-31')).toBe('31 Dec 1999');
  });

  it('handles missing or non-ISO values safely', () => {
    expect(formatIncorporationDate(null)).toBe('—');
    expect(formatIncorporationDate('invalid-date')).toBe('invalid-date');
  });
});

describe('getMatchDisplayInfo', () => {
  it('maps match types to user-friendly labels without raw Fuse scores', () => {
    expect(getMatchDisplayInfo('exact-current-name').label).toBe('Exact match');
    expect(
      getMatchDisplayInfo('exact-company-number').label
    ).toBe('Exact company number match');
    expect(
      getMatchDisplayInfo('exact-previous-name').label
    ).toBe('Previous-name match');
    expect(getMatchDisplayInfo('fuzzy-current-name').label).toBe('Fuzzy match');
    expect(
      getMatchDisplayInfo('fuzzy-previous-name').label
    ).toBe('Previous-name fuzzy match');
    expect(getMatchDisplayInfo(null)).toBeNull();
    expect(getMatchDisplayInfo('unknown-type')).toBeNull();
  });
});
