import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SearchFilters from '../../components/search/SearchFilters.jsx';

const STATES = ['Delhi', 'Gujarat', 'Maharashtra'];
const STATUSES = ['Active', 'Amalgamated', 'Strike Off'];

describe('SearchFilters', () => {
  it('opens custom dropdowns, lists options, and fires change handlers', async () => {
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

    const stateDropdown = screen.getByRole('combobox', { name: /state/i });
    const statusDropdown = screen.getByRole('combobox', {
      name: /company status/i,
    });

    expect(stateDropdown).toHaveAttribute('aria-expanded', 'false');
    expect(statusDropdown).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.queryByRole('button', { name: /clear filters/i })
    ).not.toBeInTheDocument();

    // Open State dropdown and select Gujarat
    await user.click(stateDropdown);
    expect(stateDropdown).toHaveAttribute('aria-expanded', 'true');
    const stateListbox = screen.getByRole('listbox', { name: /state/i });
    expect(
      within(stateListbox).getByRole('option', { name: 'All States' })
    ).toBeInTheDocument();
    await user.click(
      within(stateListbox).getByRole('option', { name: 'Gujarat' })
    );
    expect(onStateChange).toHaveBeenCalledWith('Gujarat');
    expect(stateDropdown).toHaveAttribute('aria-expanded', 'false');

    // Open Company Status dropdown and select Active
    await user.click(statusDropdown);
    const statusListbox = screen.getByRole('listbox', {
      name: /company status/i,
    });
    expect(
      within(statusListbox).getByRole('option', { name: 'All Statuses' })
    ).toBeInTheDocument();
    await user.click(
      within(statusListbox).getByRole('option', { name: 'Active' })
    );
    expect(onStatusChange).toHaveBeenCalledWith('Active');
    expect(statusDropdown).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports keyboard navigation and Escape dismissal', async () => {
    const user = userEvent.setup();
    const onStateChange = vi.fn();

    render(
      <SearchFilters
        states={STATES}
        statuses={STATUSES}
        selectedState=""
        selectedStatus=""
        onStateChange={onStateChange}
        onStatusChange={vi.fn()}
        onClearFilters={vi.fn()}
      />
    );

    const stateDropdown = screen.getByRole('combobox', { name: /state/i });
    stateDropdown.focus();

    await user.keyboard('{ArrowDown}');
    expect(stateDropdown).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{ArrowDown}{Enter}');
    expect(onStateChange).toHaveBeenCalledWith('Delhi');
    expect(stateDropdown).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{ArrowDown}{Escape}');
    expect(stateDropdown).toHaveAttribute('aria-expanded', 'false');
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
