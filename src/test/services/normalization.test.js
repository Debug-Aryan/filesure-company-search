import { describe, expect, it } from 'vitest';
import {
  MAX_QUERY_LENGTH,
  normalizeCompanyNumber,
  normalizeText,
  sanitizeQuery,
} from '../../services/normalization.js';

describe('normalization utilities', () => {
  it('converts text to lowercase', () => {
    expect(normalizeText('BLUEPEAK INFRA LIMITED')).toBe('bluepeak infra limited');
  });

  it('trims leading and trailing whitespace', () => {
    expect(normalizeText('   Apex Ventures   ')).toBe('apex ventures');
  });

  it('collapses repeated internal whitespace', () => {
    expect(normalizeText('Nova\t\tTech   Systems\nIndia')).toBe(
      'nova tech systems india'
    );
  });

  it('normalizes punctuation into spaces while preserving suffixes', () => {
    expect(normalizeText('Pvt. Ltd., & Co. (India)!')).toBe('pvt ltd co india');
  });

  it('converts hyphens into spaces', () => {
    expect(normalizeText('Blue-Peak Agro-Foods')).toBe('blue peak agro foods');
  });

  it('normalizes Unicode combining marks consistently', () => {
    expect(normalizeText('Café Éclair Holdings')).toBe('cafe eclair holdings');
  });

  it('returns empty string for null, undefined, empty, and non-string values', () => {
    expect(normalizeText(null)).toBe('');
    expect(normalizeText(undefined)).toBe('');
    expect(normalizeText('')).toBe('');
    expect(normalizeText(42)).toBe('');
    expect(normalizeCompanyNumber(null)).toBe('');
    expect(normalizeCompanyNumber(undefined)).toBe('');
    expect(normalizeCompanyNumber('')).toBe('');
    expect(normalizeCompanyNumber(42)).toBe('');
  });

  it('uppercases company numbers and strips whitespace and punctuation', () => {
    expect(normalizeCompanyNumber('  u63241-up 2023/ptc.100000 ')).toBe(
      'U63241UP2023PTC100000'
    );
  });

  it('caps unusually long queries in sanitizeQuery', () => {
    const oversized = `   ${'x'.repeat(MAX_QUERY_LENGTH + 100)}   `;
    expect(sanitizeQuery(oversized)).toHaveLength(MAX_QUERY_LENGTH);
    expect(sanitizeQuery(null)).toBe('');
  });
});
