import Papa from 'papaparse';

export const DATASET_URL = '/companies.csv';

export const EXPECTED_HEADERS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
];

export const EMPTY_STATS = {
  totalRows: 0,
  validRecords: 0,
  rejectedRecords: 0,
  recordsWithOldNames: 0,
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidCalendarDate(value) {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateAndNormalizeRow(rawRow, rowNumber, seenCompanyNumbers, rowParseIssues) {
  const companyNumber = normalizeString(rawRow.company_number);
  const name = normalizeString(rawRow.name);
  const rawOldName = normalizeString(rawRow.old_name);
  const oldName = rawOldName === '' ? null : rawOldName;
  const state = normalizeString(rawRow.state);
  const incorporated = normalizeString(rawRow.incorporated);
  const status = normalizeString(rawRow.status);
  const rawCapital = normalizeString(rawRow.paid_up_capital_inr);

  const reasons = [];

  if (rowParseIssues && rowParseIssues.length > 0) {
    reasons.push(...rowParseIssues);
  }

  if (!companyNumber) {
    reasons.push('Missing or empty company_number');
  } else {
    const normalizedKey = companyNumber.toUpperCase();
    if (seenCompanyNumbers.has(normalizedKey)) {
      reasons.push(`Duplicate company_number "${companyNumber}"`);
    }
  }

  if (!name) {
    reasons.push('Missing or empty name');
  }

  if (!state) {
    reasons.push('Missing or empty state');
  }

  if (!incorporated) {
    reasons.push('Missing or empty incorporated date');
  } else if (!isValidCalendarDate(incorporated)) {
    reasons.push(`Invalid incorporated date "${incorporated}" (expected valid YYYY-MM-DD)`);
  }

  if (!status) {
    reasons.push('Missing or empty status');
  }

  let paidUpCapital = NaN;
  if (!rawCapital) {
    reasons.push('Missing or empty paid_up_capital_inr');
  } else {
    paidUpCapital = Number(rawCapital);
    if (!Number.isFinite(paidUpCapital) || paidUpCapital < 0) {
      reasons.push(
        `Invalid paid_up_capital_inr "${rawCapital}" (expected finite non-negative number)`
      );
    }
  }

  if (reasons.length > 0) {
    return {
      valid: false,
      error: {
        row: rowNumber,
        company_number: companyNumber || null,
        reason: reasons.join('; '),
      },
    };
  }

  seenCompanyNumbers.add(companyNumber.toUpperCase());

  return {
    valid: true,
    company: {
      company_number: companyNumber,
      name,
      old_name: oldName,
      state,
      incorporated,
      status,
      paid_up_capital_inr: paidUpCapital,
    },
  };
}

function getLoadErrorMessage(error, datasetUrl) {
  if (error instanceof Error && error.message) {
    return `Failed to load dataset from "${datasetUrl}": ${error.message}`;
  }
  if (typeof error === 'string' && error.trim()) {
    return `Failed to load dataset from "${datasetUrl}": ${error.trim()}`;
  }
  return `Failed to load dataset from "${datasetUrl}". Verify that the file exists and is accessible.`;
}

function collectRowParseIssues(parseErrors) {
  const issuesByRow = new Map();

  for (const issue of parseErrors) {
    if (typeof issue.row !== 'number') {
      continue;
    }
    const existing = issuesByRow.get(issue.row) ?? [];
    existing.push(issue.message || `CSV parse error (${issue.code || 'unknown'})`);
    issuesByRow.set(issue.row, existing);
  }

  return issuesByRow;
}

export function loadCompanies(datasetUrl = DATASET_URL) {
  return new Promise((resolve, reject) => {
    Papa.parse(datasetUrl, {
      download: true,
      header: true,
      skipEmptyLines: 'greedy',
      dynamicTyping: false,
      transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
      complete: (results) => {
        const fields = results.meta?.fields;

        if (!Array.isArray(fields) || fields.length === 0) {
          reject(
            new Error(
              `Invalid CSV format at "${datasetUrl}": header row is missing or unreadable.`
            )
          );
          return;
        }

        const missingHeaders = EXPECTED_HEADERS.filter((header) => !fields.includes(header));

        if (missingHeaders.length > 0) {
          reject(
            new Error(
              `Invalid CSV header structure at "${datasetUrl}". Missing required columns: ${missingHeaders.join(', ')}.`
            )
          );
          return;
        }

        const parseErrors = Array.isArray(results.errors) ? results.errors : [];
        const fatalParseErrors = parseErrors.filter((issue) => typeof issue.row !== 'number');
        const rows = Array.isArray(results.data) ? results.data : [];

        if (fatalParseErrors.length > 0 && rows.length === 0) {
          const message = fatalParseErrors.map((issue) => issue.message).join('; ');
          reject(new Error(`Failed to parse CSV at "${datasetUrl}": ${message}`));
          return;
        }

        const rowParseIssues = collectRowParseIssues(parseErrors);
        const seenCompanyNumbers = new Set();
        const companies = [];
        const errors = [];
        let recordsWithOldNames = 0;

        for (let index = 0; index < rows.length; index += 1) {
          // Header occupies CSV row 1; first data row is row 2.
          const rowNumber = index + 2;
          const validation = validateAndNormalizeRow(
            rows[index],
            rowNumber,
            seenCompanyNumbers,
            rowParseIssues.get(index)
          );

          if (!validation.valid) {
            errors.push(validation.error);
            continue;
          }

          companies.push(validation.company);
          if (validation.company.old_name !== null) {
            recordsWithOldNames += 1;
          }
        }

        resolve({
          companies,
          stats: {
            totalRows: rows.length,
            validRecords: companies.length,
            rejectedRecords: errors.length,
            recordsWithOldNames,
          },
          errors,
        });
      },
      error: (error) => {
        reject(new Error(getLoadErrorMessage(error, datasetUrl)));
      },
    });
  });
}
