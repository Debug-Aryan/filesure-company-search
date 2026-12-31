import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SearchBar from '../../components/search/SearchBar.jsx';

function ControlledSearchBar({ onChangeSpy, onClearSpy }) {
  const [value, setValue] = useState('');
  return (
    <SearchBar
      value={value}
      onChange={(next) => {
        setValue(next);
        onChangeSpy?.(next);
      }}
      onClear={() => {
        setValue('');
        onClearSpy?.();
      }}
    />
  );
}

describe('SearchBar', () => {
  it('renders an accessible labeled input and lets users type and clear', async () => {
    const user = userEvent.setup();
    const onChangeSpy = vi.fn();
    const onClearSpy = vi.fn();

    render(
      <ControlledSearchBar onChangeSpy={onChangeSpy} onClearSpy={onClearSpy} />
    );

    const input = screen.getByRole('textbox', {
      name: /search by company name, previous name or company number/i,
    });
    expect(input).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /clear search/i })
    ).not.toBeInTheDocument();

    await user.type(input, 'Bluepeak');
    expect(input).toHaveValue('Bluepeak');
    expect(onChangeSpy).toHaveBeenLastCalledWith('Bluepeak');

    const clearButton = screen.getByRole('button', { name: /clear search/i });
    await user.click(clearButton);

    expect(onClearSpy).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('');
  });
});
