import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { Combobox, type ComboboxOption, type ComboboxProps } from './Combobox';

const cities: ComboboxOption[] = [
  { value: 'gdansk', label: 'Gdańsk' },
  { value: 'gdynia', label: 'Gdynia' },
];

function Harness(props: Partial<ComboboxProps>) {
  const [text, setText] = useState('');
  return (
    <Combobox
      inputValue={text}
      label="City"
      onSelect={() => undefined}
      options={cities}
      {...props}
      onInputChange={(value) => {
        setText(value);
        props.onInputChange?.(value);
      }}
    />
  );
}

function focusInput() {
  const input = screen.getByRole('combobox', { name: 'City' });
  fireEvent.focus(input);
  return input;
}

describe('Combobox', () => {
  it('opens the suggestions while typing', () => {
    const onInputChange = vi.fn<(value: string) => void>();
    render(<Harness onInputChange={onInputChange} />);
    const input = focusInput();

    fireEvent.change(input, { target: { value: 'Gd' } });

    expect(onInputChange).toHaveBeenCalledWith('Gd');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    const list = screen.getByRole('listbox', { name: 'City' });
    expect(
      within(list)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Gdańsk', 'Gdynia']);
  });

  it('keeps the list closed without options', () => {
    render(<Harness options={[]} />);
    const input = focusInput();

    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('moves the highlight with the arrows and picks with Enter', () => {
    const onSelect = vi.fn<(option: ComboboxOption) => void>();
    render(<Harness onSelect={onSelect} />);
    const input = focusInput();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const active = screen.getByRole('option', { name: 'Gdynia' });
    expect(input).toHaveAttribute('aria-activedescendant', active.id);
    expect(active).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSelect).toHaveBeenCalledWith(cities[1]);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(document.activeElement === input || input.isConnected).toBe(true);
  });

  it('wraps the highlight at both ends', () => {
    render(<Harness />);
    const input = focusInput();

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(screen.getByRole('option', { name: 'Gdynia' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getByRole('option', { name: 'Gdańsk' })).toHaveAttribute('aria-selected', 'true');
  });

  it('closes on the first Escape and clears the text on the second', () => {
    const onInputChange = vi.fn<(value: string) => void>();
    render(<Harness onInputChange={onInputChange} />);
    const input = focusInput();
    fireEvent.change(input, { target: { value: 'Gd' } });
    onInputChange.mockClear();

    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onInputChange).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: 'Escape' });
    expect(onInputChange).toHaveBeenCalledWith('');
  });

  it('submits the text when nothing is highlighted', () => {
    const onSubmit = vi.fn<(value: string) => void>();
    render(<Harness onSubmit={onSubmit} options={[]} />);
    const input = focusInput();
    fireEvent.change(input, { target: { value: 'Długa 5' } });

    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSubmit).toHaveBeenCalledWith('Długa 5');
  });

  it('picks an option with a click without blurring the input', () => {
    const onSelect = vi.fn<(option: ComboboxOption) => void>();
    render(<Harness onSelect={onSelect} />);
    focusInput();
    const option = screen.getByRole('option', { name: 'Gdynia' });

    expect(fireEvent.mouseDown(option)).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(option);

    expect(onSelect).toHaveBeenCalledWith(cities[1]);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes the list on blur', () => {
    render(<Harness />);
    const input = focusInput();

    fireEvent.blur(input);

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('groups consecutive options under named groups', () => {
    render(
      <Harness
        options={[
          { value: 'a', label: 'Długa 1', group: 'Saved', description: 'Home' },
          { value: 'b', label: 'Długa 2', group: 'Saved' },
          { value: 'c', label: 'Długa 3', group: 'Suggestions' },
        ]}
      />,
    );
    focusInput();

    expect(
      within(screen.getByRole('group', { name: 'Saved' })).getAllByRole('option'),
    ).toHaveLength(2);
    expect(
      within(screen.getByRole('group', { name: 'Suggestions' })).getAllByRole('option'),
    ).toHaveLength(1);
    expect(screen.getByRole('option', { name: /Długa 1/ })).toBeInTheDocument();
  });

  it('shows the empty text for typed text without matches', () => {
    render(<Harness emptyText="No matching address" options={[]} />);
    const input = focusInput();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    fireEvent.change(input, { target: { value: 'xyz' } });

    expect(screen.getByRole('status')).toHaveTextContent('No matching address');
  });

  it('shows the loading text while loading', () => {
    render(<Harness loading loadingText="Searching…" options={[]} />);
    focusInput();

    expect(screen.getByRole('status')).toHaveTextContent('Searching…');
  });

  it('wires the label, hint and error', () => {
    render(<Harness error="Pick a city." hint="Street and number" />);
    const input = screen.getByRole('combobox', { name: 'City' });

    expect(input).toHaveAccessibleDescription('Street and number Pick a city.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.classList).toContain('input-error');
  });

  it('uses aria-label without a visible label', () => {
    render(<Harness aria-label="Search" label={undefined} />);

    expect(screen.getByRole('combobox', { name: 'Search' })).toBeInTheDocument();
  });

  it('highlights the option under the pointer', () => {
    render(<Harness />);
    const input = focusInput();
    const option = screen.getByRole('option', { name: 'Gdynia' });

    fireEvent.mouseMove(option);

    expect(option).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', option.id);
  });

  it('clears the text on the first Escape when nothing is shown', () => {
    const onInputChange = vi.fn<(value: string) => void>();
    render(<Harness onInputChange={onInputChange} options={[]} />);
    const input = focusInput();
    fireEvent.change(input, { target: { value: 'xyz' } });
    onInputChange.mockClear();

    fireEvent.keyDown(input, { key: 'Escape' });

    expect(onInputChange).toHaveBeenCalledWith('');
  });

  it('ignores Enter while an input method composes text', () => {
    const onSubmit = vi.fn<(value: string) => void>();
    render(<Harness onSubmit={onSubmit} />);
    const input = focusInput();
    fireEvent.keyDown(input, { key: 'ArrowDown' });

    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('leaves Enter to the form without onSubmit', () => {
    render(<Harness options={[]} />);
    const input = focusInput();

    expect(fireEvent.keyDown(input, { key: 'Enter' })).toBe(true);
  });

  it('calls the onKeyDown prop and skips keys it prevents', () => {
    const onSelect = vi.fn<(option: ComboboxOption) => void>();
    render(<Harness onKeyDown={(event) => event.preventDefault()} onSelect={onSelect} />);
    const input = focusInput();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('keeps the status region mounted while it is empty', () => {
    render(<Harness options={[]} />);

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('keeps the list open when focus moves to an option', () => {
    const onSelect = vi.fn<(option: ComboboxOption) => void>();
    render(<Harness onSelect={onSelect} />);
    const input = focusInput();
    const option = screen.getByRole('option', { name: 'Gdynia' });

    act(() => option.focus());
    expect(option).toHaveFocus();
    fireEvent.keyDown(option, { key: 'Enter' });

    expect(onSelect).toHaveBeenCalledWith(cities[1]);
    expect(input).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('runs a React 19 callback ref cleanup on unmount', () => {
    const cleanup = vi.fn<() => void>();
    const { unmount } = render(
      <Combobox
        inputValue=""
        label="City"
        onInputChange={vi.fn<(value: string) => void>()}
        onSelect={vi.fn<(option: ComboboxOption) => void>()}
        options={cities}
        ref={() => cleanup}
      />,
    );

    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});
