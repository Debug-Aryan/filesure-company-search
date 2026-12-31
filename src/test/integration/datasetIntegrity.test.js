import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadCompanies } from '../../services/companyService.js';
import { createMockXHR } from '../helpers/mockXhr.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Real dataset integrity (public/companies.csv)', () => {
  it('loads and validates all 600 authentic company records accurately', async () => {
    const csvPath = path.resolve(process.cwd(), 'public', 'companies.csv');
    const csvText = fs.readFileSync(csvPath, 'utf8');

    vi.stubGlobal(
      'XMLHttpRequest',
      createMockXHR({
        '/companies.csv': { status: 200, body: csvText },
      })
    );

    const result = await loadCompanies('/companies.csv');

    expect(result.stats.totalRows).toBe(600);
    expect(result.stats.validRecords).toBe(600);
    expect(result.stats.rejectedRecords).toBe(0);
    expect(result.errors).toEqual([]);
    expect(result.stats.recordsWithOldNames).toBe(90);

    const states = new Set(result.companies.map((c) => c.state));
    const statuses = new Set(result.companies.map((c) => c.status));
    const companyNumbers = new Set(result.companies.map((c) => c.company_number));

    expect(states.size).toBe(10);
    expect(statuses.size).toBe(4);
    expect(companyNumbers.size).toBe(600);
  });
});
