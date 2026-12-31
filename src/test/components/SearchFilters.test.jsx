import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SearchFilters from '../../components/search/SearchFilters.jsx';

const STATES = ['Delhi', 'Gujarat', 'Maharashtra'];
const STATUSES = ['Active', 'Amalgamated', 'Strike Off'];

describe('SearchFilters', () => {
  it('renders state and status options and fires change handlers', async () => {
    const user = userEvent.setup();
    const onStateChange = vi.fn();
    const onStatusChange = vi.fn();

    render(
      <SearchFilters
        states={STATES}
        statuses={STATUSES}
        selectedState=""
        selectedStatus=""
        onStateChange={onStateChange}
        onStatusChange={onStatusChange}
        onClearFilters={vi.fn()}
      />
    );

    const stateSelect = screen.getByRole('combobox', { name: /state/i });
    const statusSelect = screen.getByRole('combobox', {
      name: /company status/i,
    });

    expect(screen.getByRole('option', { name: 'All States' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Gujarat' })).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'All Statuses' })
    ).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Active' })).toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: /clear filters/i })
    ).not.toBeInTheDocument();

    await user.selectOptions(stateSelect, 'Gujarat');
    expect(onStateChange).toHaveBeenCalledWith('Gujarat');

    await user.selectOptions(statusSelect, 'Active');
    expect(onStatusChange).toHaveBeenCalledWith('Active');
  });

  it('shows Clear filters button when a filter is active and calls onClearFilters', async () => {
    const user = userEvent.setup();
    const onClearFilters = vi.fn();

    render(
      <SearchFilters
        states={STATES}
        statuses={STATUSES}
        selectedState="Gujarat"
        selectedStatus="Active"
        onStateChange={vi.fn()}
        onStatusChange={vi.fn()}
        onClearFilters={onClearFilters}
      />
    );

    const clearButton = screen.getByRole('button', { name: /clear filters/i });
    await user.click(clearButton);
    expect(onClearFilters).toHaveBeenCalledTimes(1);
  });
});
