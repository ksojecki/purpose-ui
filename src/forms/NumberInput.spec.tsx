import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { NumberInput, type NumberInputProps } from './NumberInput';

function Controlled(props: Partial<NumberInputProps> & { initial?: number | null }) {
  const { initial = null, onValueChange, ...rest } = props;
  const [value, setValue] = useState<number | null>(initial);
  return (
    <NumberInput
      label="Amount"
      {...rest}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
      value={value}
    />
  );
}

describe('NumberInput', () => {
  it('renders a labelled number input showing the value', () => {
    render(
      <NumberInput
        label="Amount"
        onValueChange={vi.fn<(value: number | null) => void>()}
        value={250}
      />,
    );

    const input = screen.getByRole('spinbutton', { name: 'Amount' });
    expect(input).toHaveAttribute('type', 'number');
    expect(input).toHaveValue(250);
  });

  it('shows an empty field for null', () => {
    render(
      <NumberInput
        label="Amount"
        onValueChange={vi.fn<(value: number | null) => void>()}
        value={null}
      />,
    );

    expect(screen.getByRole('spinbutton', { name: 'Amount' })).toHaveValue(null);
  });

  it('reports typed numbers', () => {
    const onValueChange = vi.fn<(value: number | null) => void>();
    render(<Controlled onValueChange={onValueChange} />);

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Amount' }), {
      target: { value: '2.5' },
    });

    expect(onValueChange).toHaveBeenLastCalledWith(2.5);
    expect(screen.getByRole('spinbutton')).toHaveValue(2.5);
  });

  it('reports null when the field is cleared', () => {
    const onValueChange = vi.fn<(value: number | null) => void>();
    render(<Controlled initial={3} onValueChange={onValueChange} />);

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Amount' }), {
      target: { value: '' },
    });

    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole('spinbutton')).toHaveValue(null);
  });

  it('shows the unit inside the field and describes the input with it', () => {
    render(
      <NumberInput
        hint="Per portion."
        label="Amount"
        onValueChange={vi.fn<(value: number | null) => void>()}
        unit="g"
        value={250}
      />,
    );

    const input = screen.getByRole('spinbutton', { name: 'Amount' });
    expect(input).toHaveAccessibleDescription('g Per portion.');
    const frame = screen.getByText('g').parentElement;
    expect(frame).toHaveClass('input');
    expect(frame).toContainElement(input);
    expect(input).not.toHaveClass('input');
  });

  it('marks the field invalid and passes native props', () => {
    render(
      <NumberInput
        controlSize="sm"
        error="Too much."
        label="Amount"
        max={10}
        min={0}
        onValueChange={vi.fn<(value: number | null) => void>()}
        step={0.5}
        unit="zł"
        value={12}
      />,
    );

    const input = screen.getByRole('spinbutton', { name: 'Amount' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('min', '0');
    expect(input).toHaveAttribute('max', '10');
    expect(input).toHaveAttribute('step', '0.5');
    expect(input).toHaveAccessibleDescription('zł Too much.');
    expect(screen.getByText('zł').parentElement).toHaveClass('input', 'input-sm', 'input-error');
  });
});
