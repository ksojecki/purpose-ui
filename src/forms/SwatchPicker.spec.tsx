import { fireEvent, render, screen } from '@testing-library/react';
import { SwatchPicker, type SwatchOption } from './SwatchPicker';

const options: SwatchOption[] = [
  { value: 'auto', label: 'Automatic', color: 'linear-gradient(45deg, red, blue)' },
  {
    value: '#0f766e',
    label: 'Teal',
    color: '#0f766e',
    description: 'Used by Groceries',
    marked: true,
  },
  { value: '#b91c1c', label: 'Red', color: '#b91c1c', disabled: true },
];

describe('SwatchPicker', () => {
  it('renders a named radio group with the chosen swatch checked', () => {
    render(
      <SwatchPicker
        label="Colour"
        onChange={vi.fn<(value: string) => void>()}
        options={options}
        value="auto"
      />,
    );

    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Colour' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Automatic' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Teal' })).not.toBeChecked();
  });

  it('calls onChange with the chosen value', () => {
    const onChange = vi.fn<(value: string) => void>();
    render(<SwatchPicker label="Colour" onChange={onChange} options={options} value="auto" />);

    fireEvent.click(screen.getByRole('radio', { name: 'Teal' }));

    expect(onChange).toHaveBeenCalledWith('#0f766e');
  });

  it('shares one name so the browser moves the choice with arrow keys', () => {
    render(
      <SwatchPicker label="Colour" onChange={vi.fn<(value: string) => void>()} options={options} />,
    );
    const radios = screen.getAllByRole('radio');

    expect(new Set(radios.map((radio) => radio.getAttribute('name'))).size).toBe(1);
    radios[0].focus();
    expect(radios[0]).toHaveFocus();
  });

  it('describes and marks a swatch', () => {
    render(
      <SwatchPicker label="Colour" onChange={vi.fn<(value: string) => void>()} options={options} />,
    );
    const teal = screen.getByRole('radio', { name: 'Teal' });

    expect(teal).toHaveAccessibleDescription('Used by Groceries');
    expect(teal.closest('label')).toHaveAttribute('title', 'Used by Groceries');
    expect(teal.closest('label')?.querySelector('.absolute')).toBeInTheDocument();
    expect(teal.nextElementSibling).toHaveStyle({ background: '#0f766e' });
  });

  it('disables single options or the whole group', () => {
    const { rerender } = render(
      <SwatchPicker label="Colour" onChange={vi.fn<(value: string) => void>()} options={options} />,
    );
    expect(screen.getByRole('radio', { name: 'Red' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: 'Teal' })).toBeEnabled();

    rerender(
      <SwatchPicker
        disabled
        label="Colour"
        onChange={vi.fn<(value: string) => void>()}
        options={options}
      />,
    );
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toBeDisabled();
    }
  });

  it('marks the group invalid and describes each radio with the error', () => {
    render(
      <SwatchPicker
        error="Pick a colour."
        label="Colour"
        onChange={vi.fn<(value: string) => void>()}
        options={options}
      />,
    );

    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('radio', { name: 'Automatic' })).toHaveAccessibleDescription(
      'Pick a colour.',
    );
  });
});
