# FileSure Company Search

A client-side company-search application built for the FileSure take-home assignment. It enables fast, spelling-tolerant lookup and filtering across a supplied dataset of 600 fictional registered company records.

## Overview

FileSure Company Search parses and validates a static CSV dataset in the browser, builds a normalized search index using Fuse.js, and presents scannable results with clear match-reason indicators and responsive filtering controls.

## Features

- **Current company-name search** with exact, prefix, and substring matching.
- **Previous company-name search** with highlighted previous-name match callouts.
- **Company-number (CIN) search** with normalized exact and partial identifier matching.
- **Fuzzy spelling-tolerant search** powered by Fuse.js for typos and approximate spellings.
- **Search relevance ranking** prioritizing exact identifiers and current/previous names ahead of partial and fuzzy matches.
- **State filtering** across all available states in the dataset via an accessible custom dropdown.
- **Company-status filtering** (`Active`, `Amalgamated`, `Strike Off`, `Under Liquidation`) with active-filter chips and one-click clear actions.
- **Match-reason indicators** translating internal match types into user-friendly labels without exposing raw fuzzy scores.
- **Company details modal** displaying complete record metadata and one-click CIN copy.
- **Responsive interface** built with Tailwind CSS for desktop and mobile viewports.
- **Empty, loading, and error states** covering initial guidance, no-result suggestions, filtered-out states, dataset loading, and retryable load errors.

## Technology Stack

- **React** (UI library)
- **Vite** (build tool and dev server)
- **JavaScript** (ES modules)
- **Tailwind CSS** (styling via `@tailwindcss/vite`)
- **Fuse.js** (fuzzy search engine)
- **PapaParse** (CSV parsing)
- **Lucide React** (iconography)
- **Vitest** (test runner and coverage)
- **React Testing Library** (component and hook testing)

## Architecture

The application separates data ingestion, search indexing, state management, and presentation into focused modules:

1. **Dataset loading and validation** (`src/services/companyService.js`): Loads `/companies.csv` using PapaParse, verifies required headers, checks calendar dates and numeric `paid_up_capital_inr` values, rejects duplicate `company_number` entries, and normalizes blank `old_name` fields to `null`.
2. **Search normalization** (`src/services/normalization.js`): Trims and bounds query length, applies Unicode normalization, strips diacritics and punctuation for name comparisons, and normalizes company numbers to uppercase alphanumeric strings.
3. **Exact and fuzzy matching** (`src/services/searchService.js`): Runs deterministic exact, prefix, and substring checks on company names, previous names, and company numbers, alongside a Fuse.js fuzzy index weighted toward current names over previous names (excluding company numbers from fuzzy matching to prevent noisy identifier hits).
4. **Ranking** (`src/services/searchService.js`): Assigns a single best match per company using `MATCH_PRIORITY`, ordering exact CIN matches first, followed by exact/prefix/substring current and previous name matches, fuzzy name matches, and partial CIN matches.
5. **Search and filtering integration** (`src/hooks/useCompanies.js`, `src/hooks/useCompanySearch.js`): Loads records once with retry support, memoizes the search engine index, derives sorted state and status filter options from the dataset, and applies filters without mutating relevance order.
6. **React components and formatting** (`src/components/`, `src/utils/formatters.js`): Cleanly isolates layout (`Header`, `Footer`), search controls (`SearchBar`, `SearchFilters`), accessible UI primitives (`CustomDropdown`, `EmptyState`, `LoadingState`, `ErrorState`), result display (`CompanyList`, `CompanyCard`, `CompanyDetailModal`), and INR/date/match-label formatting helpers.

## Installation

```bash
git clone [repository-url]
cd filesure-company-search
npm install
npm run dev
```

## Testing

The following test scripts are configured in `package.json`:

```bash
npm run test
npm run test:coverage
```

- `npm run test` runs the Vitest suite once (`vitest run`).
- `npm run test:coverage` runs the suite with v8 coverage reporting (`vitest run --coverage`).

## Production Build

```bash
npm run build
```

Vite outputs the production bundle to `dist/`, including the static dataset copied from `public/companies.csv` to `dist/companies.csv` so it is served at `/companies.csv`.

## Live Demo

- **Vercel Deployment URL:** `[Add your deployed Vercel URL here]`

## Project Structure

```text
filesure-company-search/
├── public/
│   └── companies.csv
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── CustomDropdown.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorState.jsx
│   │   │   └── LoadingState.jsx
│   │   ├── company/
│   │   │   ├── CompanyCard.jsx
│   │   │   ├── CompanyDetailModal.jsx
│   │   │   └── CompanyList.jsx
│   │   ├── layout/
│   │   │   ├── Footer.jsx
│   │   │   └── Header.jsx
│   │   └── search/
│   │       ├── SearchBar.jsx
│   │       └── SearchFilters.jsx
│   ├── hooks/
│   │   ├── useCompanies.js
│   │   └── useCompanySearch.js
│   ├── services/
│   │   ├── companyService.js
│   │   ├── normalization.js
│   │   └── searchService.js
│   ├── test/
│   │   ├── components/
│   │   ├── helpers/
│   │   ├── hooks/
│   │   ├── integration/
│   │   ├── services/
│   │   ├── utils/
│   │   └── setup.js
│   ├── utils/
│   │   └── formatters.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

## Dataset Note

The supplied `public/companies.csv` dataset contains 600 fictional company records provided solely for this assignment and intended for search and identification demonstration purposes. No company records have been altered.

## Author

Submitted for the FileSure Company Search take-home assignment.
