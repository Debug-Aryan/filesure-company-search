import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CompanyCard from '../../components/company/CompanyCard.jsx';

const baseCompany = {
  company_number: 'U91543WB1991PTC100411',
  name: 'Quillon Agro India Private Limited',
  old_name: 'Everline Foods Pvt Ltd',
  state: 'West Bengal',
  incorporated: '2015-03-12',
  status: 'Active',
  paid_up_capital_inr: 2500000,
};

describe('CompanyCard', () => {
  it('displays company details, Indian currency formatting, and readable date', () => {
    render(
      <CompanyCard
        result={{
          company: baseCompany,
          matchType: 'exact-current-name',
          matchedField: 'name',
          matchedValue: baseCompany.name,
          score: 0,
        }}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'Quillon Agro India Private Limited' })
    ).toBeInTheDocument();
    expect(screen.getByText('U91543WB1991PTC100411')).toBeInTheDocument();
    expect(screen.getByText('West Bengal')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('12 Mar 2015')).toBeInTheDocument();
    expect(screen.getByText('₹25,00,000')).toBeInTheDocument();
    expect(screen.getByText('Exact match')).toBeInTheDocument();
    expect(screen.queryByText(/matched previous name/i)).not.toBeInTheDocument();
  });

  it('shows previous-name match indicator only when matched via old_name', () => {
    render(
      <CompanyCard
        result={{
          company: baseCompany,
          matchType: 'exact-previous-name',
          matchedField: 'old_name',
          matchedValue: baseCompany.old_name,
          score: 0,
        }}
      />
    );

    expect(screen.getByText(/matched previous name/i)).toBeInTheDocument();
    expect(screen.getByText('Everline Foods Pvt Ltd')).toBeInTheDocument();
  });

  it('shows fuzzy-match indicator without exposing raw Fuse score', () => {
    render(
      <CompanyCard
        result={{
          company: baseCompany,
          matchType: 'fuzzy-current-name',
          matchedField: 'name',
          matchedValue: baseCompany.name,
          score: 0.2412,
        }}
      />
    );

    expect(screen.getByText('Fuzzy match')).toBeInTheDocument();
    expect(screen.queryByText(/0\.2412/)).not.toBeInTheDocument();
  });

  it('renders cleanly when optional previous name is null and handles unknown status', () => {
    render(
      <CompanyCard
        result={{
          company: {
            ...baseCompany,
            old_name: null,
            status: 'Dormant',
          },
          matchType: null,
          matchedField: null,
          matchedValue: null,
          score: 0,
        }}
      />
    );

    expect(screen.getByText('Dormant')).toBeInTheDocument();
    expect(screen.queryByText(/matched previous name/i)).not.toBeInTheDocument();
  });
});
