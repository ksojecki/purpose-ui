import { act, fireEvent, screen } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchInput } from './SearchInput';

describe('SearchInput', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a search landmark with a labelled search input', () => {
    // jsdom has no HTMLSearchElement, so React warns that <search> is an unknown tag. Browsers render it.
    const unknownTagWarning = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(
      <SearchInput label="Search" onSearch={vi.fn<(text: string) => void>()} />,
    );

    expect(unknownTagWarning.mock.calls.flat().join(' ')).toContain('search');
    expect(container.querySelector('search')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search' })).toBeInTheDocument();
  });

  it('calls onSearch once, 300 ms after the last key', () => {
    const onSearch = vi.fn<(text: string) => void>();
    render(<SearchInput label="Search" onSearch={onSearch} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 're' } });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    fireEvent.change(input, { target: { value: 'rent' } });
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(onSearch).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('rent');
  });

  it('searches at once on Enter and drops the pending call', () => {
    const onSearch = vi.fn<(text: string) => void>();
    render(<SearchInput label="Search" onSearch={onSearch} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'rent' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('rent');
  });

  it('searches on every change when debounceMs is 0', () => {
    const onSearch = vi.fn<(text: string) => void>();
    render(<SearchInput debounceMs={0} label="Search" onSearch={onSearch} />);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'a' } });

    expect(onSearch).toHaveBeenCalledWith('a');
  });

  it('clears on Escape and keeps focus', () => {
    const onSearch = vi.fn<(text: string) => void>();
    render(<SearchInput defaultValue="rent" label="Search" onSearch={onSearch} />);
    const input = screen.getByRole('searchbox');
    input.focus();

    const notPrevented = fireEvent.keyDown(input, { key: 'Escape' });

    expect(notPrevented).toBe(false);
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(onSearch).toHaveBeenLastCalledWith('');
  });

  it('ignores Enter and Escape during IME composition without preventing default', () => {
    const onSearch = vi.fn<(text: string) => void>();
    render(<SearchInput defaultValue="rent" label="Search" onSearch={onSearch} />);
    const input = screen.getByRole('searchbox');

    const enterNotPrevented = fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(enterNotPrevented).toBe(true);
    expect(onSearch).not.toHaveBeenCalled();

    const escapeNotPrevented = fireEvent.keyDown(input, { key: 'Escape', isComposing: true });
    expect(escapeNotPrevented).toBe(true);
    expect(input).toHaveValue('rent');
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('shows the clear button only with text and clears through it', () => {
    const onSearch = vi.fn<(text: string) => void>();
    render(<SearchInput clearLabel="Wyczyść" label="Search" onSearch={onSearch} />);
    const input = screen.getByRole('searchbox');
    expect(screen.queryByRole('button', { name: 'Wyczyść' })).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'rent' } });
    fireEvent.click(screen.getByRole('button', { name: 'Wyczyść' }));

    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(onSearch).toHaveBeenLastCalledWith('');
  });

  it('does not call onSearch after unmount', () => {
    const onSearch = vi.fn<(text: string) => void>();
    const { unmount } = render(<SearchInput label="Search" onSearch={onSearch} />);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'rent' } });
    unmount();
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('supports controlled value and onValueChange', () => {
    const onSearch = vi.fn<(text: string) => void>();
    const onValueChange = vi.fn<(text: string) => void>();
    const { rerender } = render(
      <SearchInput
        debounceMs={0}
        label="Search"
        onSearch={onSearch}
        onValueChange={onValueChange}
        value="soup"
      />,
    );
    const input = screen.getByRole('searchbox');
    expect(input).toHaveValue('soup');

    fireEvent.change(input, { target: { value: 'bread' } });
    expect(onValueChange).toHaveBeenCalledWith('bread');
    expect(onSearch).toHaveBeenCalledWith('bread');
    expect(input).toHaveValue('soup');

    rerender(
      <SearchInput
        debounceMs={0}
        label="Search"
        onSearch={onSearch}
        onValueChange={onValueChange}
        value=""
      />,
    );
    expect(input).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('forwards ref to the input element without resetting it on keystrokes', () => {
    const refCallback = vi.fn<(node: HTMLInputElement | null) => void>();
    render(
      <SearchInput
        debounceMs={0}
        label="Search"
        onSearch={vi.fn<(text: string) => void>()}
        ref={refCallback}
      />,
    );

    const input = screen.getByRole('searchbox');
    expect(refCallback).toHaveBeenCalledTimes(1);
    expect(refCallback).toHaveBeenLastCalledWith(input);

    fireEvent.change(input, { target: { value: 'soup' } });
    expect(refCallback).toHaveBeenCalledTimes(1);
  });
});
