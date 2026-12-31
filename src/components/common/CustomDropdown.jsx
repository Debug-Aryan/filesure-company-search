import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Accessible custom dropdown styled as an inline labeled trigger with a
 * floating popover menu.
 *
 * Supports mouse click, click-outside dismissal, and keyboard navigation
 * (ArrowUp, ArrowDown, Home, End, Enter, Space, Escape).
 */
function CustomDropdown({
  id,
  label,
  value = '',
  options = [],
  placeholder = 'All',
  onChange,
  minMenuWidth = 'min-w-[200px]',
}) {
  const generatedId = useId();
  const triggerId = id ?? `dropdown-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const optionRefs = useRef([]);

  const allOptions = [
    { value: '', label: placeholder },
    ...options.map((option) =>
      typeof option === 'string' ? { value: option, label: option } : option
    ),
  ];

  const selectedIndex = Math.max(
    0,
    allOptions.findIndex((item) => item.value === value)
  );
  const selectedOption = allOptions[selectedIndex];
  const isFiltered = value !== '';

  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && highlightedIndex >= 0) {
      const node = optionRefs.current[highlightedIndex];
      if (node && typeof node.scrollIntoView === 'function') {
        node.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [isOpen, highlightedIndex]);

  function openMenu(initialIndex = selectedIndex) {
    setIsOpen(true);
    setHighlightedIndex(initialIndex);
  }

  function closeMenu() {
    setIsOpen(false);
    setHighlightedIndex(-1);
  }

  function selectOption(optionValue) {
    onChange?.(optionValue);
    closeMenu();
  }

  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!isOpen) {
          openMenu(selectedIndex);
        } else {
          setHighlightedIndex((prev) =>
            prev < allOptions.length - 1 ? prev + 1 : 0
          );
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!isOpen) {
          openMenu(selectedIndex);
        } else {
          setHighlightedIndex((prev) =>
            prev > 0 ? prev - 1 : allOptions.length - 1
          );
        }
        break;
      }
      case 'Home': {
        if (isOpen) {
          event.preventDefault();
          setHighlightedIndex(0);
        }
        break;
      }
      case 'End': {
        if (isOpen) {
          event.preventDefault();
          setHighlightedIndex(allOptions.length - 1);
        }
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!isOpen) {
          openMenu(selectedIndex);
        } else if (highlightedIndex >= 0 && allOptions[highlightedIndex]) {
          selectOption(allOptions[highlightedIndex].value);
        }
        break;
      }
      case 'Escape': {
        if (isOpen) {
          event.preventDefault();
          closeMenu();
        }
        break;
      }
      case 'Tab': {
        if (isOpen) {
          closeMenu();
        }
        break;
      }
      default:
        break;
    }
  }

  return (
    <div ref={containerRef} className="relative inline-block w-full sm:w-auto">
      <button
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={`${label}: ${selectedOption?.label ?? placeholder}`}
        aria-activedescendant={
          isOpen && highlightedIndex >= 0
            ? `${listboxId}-option-${highlightedIndex}`
            : undefined
        }
        onClick={() => (isOpen ? closeMenu() : openMenu(selectedIndex))}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-2.5 rounded-lg border px-3.5 py-2 text-sm transition-all sm:w-auto focus:outline-none focus-visible:border-[#157364] focus-visible:ring-3 focus-visible:ring-[#157364]/15 ${
          isOpen
            ? 'border-[#157364] bg-white ring-3 ring-[#157364]/15'
            : isFiltered
              ? 'border-[#c4ddd8] bg-[#f4faf8] hover:border-[#9ec8bf]'
              : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        <span className="truncate whitespace-nowrap">
          <span className="text-slate-500">{label}:</span>{' '}
          <span className="font-medium text-slate-900">
            {selectedOption?.label ?? placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#157364]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={label}
          className={`dropdown-menu-enter absolute left-0 z-30 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.14)] ring-1 ring-slate-900/5 sm:w-max ${minMenuWidth}`}
        >
          {allOptions.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;

            return (
              <li
                key={option.value || '__all__'}
                id={`${listboxId}-option-${index}`}
                ref={(el) => {
                  optionRefs.current[index] = el;
                }}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => selectOption(option.value)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isSelected
                    ? 'bg-[#edf6f4] font-medium text-[#0f5c50]'
                    : isHighlighted
                      ? 'bg-slate-50 text-slate-900'
                      : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && (
                  <Check
                    className="h-4 w-4 shrink-0 text-[#157364]"
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default CustomDropdown;
