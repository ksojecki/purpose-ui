import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ColorInput } from './ColorInput';

function Controlled({ onChange }: { onChange: (value: string) => void }) {
  const [value, setValue] = useState('#2f6b7a');
  return (
    <ColorInput
      label="Primary"
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
      value={value}
    />
  );
}

function StatefulColorInput() {
  const [value, setValue] = useState('#2f6b7a');
  return <ColorInput label="Primary" onChange={setValue} value={value} />;
}

describe('ColorInput', () => {
  it('takes the picker name from pickerLabel', () => {
    render(
      <ColorInput
        label="Kolor"
        onChange={() => undefined}
        pickerLabel="Wybierz kolor"
        value="#2f6b7a"
      />,
    );
    expect(screen.getByLabelText('Wybierz kolor')).toHaveAttribute('type', 'color');
  });

  it('names the text field after the label and the swatch as its picker', () => {
    render(<ColorInput label="Primary" onChange={() => {}} value="#2f6b7a" />);
    expect(screen.getByLabelText('Primary')).toHaveValue('#2f6b7a');
    expect(screen.getByLabelText('Primary colour picker')).toHaveAttribute('type', 'color');
  });

  it('updates the text field when a colour is picked', () => {
    const onChange = vi.fn<(value: string) => void>();
    render(<Controlled onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Primary colour picker'), {
      target: { value: '#a65f33' },
    });
    expect(onChange).toHaveBeenCalledWith('#a65f33');
    expect(screen.getByLabelText('Primary')).toHaveValue('#a65f33');
  });

  it('updates the swatch from typed text and reports lowercase hex', () => {
    const onChange = vi.fn<(value: string) => void>();
    render(<Controlled onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Primary'), { target: { value: '#A65F33' } });
    expect(onChange).toHaveBeenLastCalledWith('#a65f33');
    expect(screen.getByLabelText('Primary colour picker')).toHaveValue('#a65f33');
  });

  it('accepts short hex without the hash', () => {
    const onChange = vi.fn<(value: string) => void>();
    render(<Controlled onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Primary'), { target: { value: 'f60' } });
    expect(onChange).toHaveBeenLastCalledWith('#ff6600');
  });

  it('marks partial text invalid without calling onChange or moving the swatch', () => {
    const onChange = vi.fn<(value: string) => void>();
    render(<Controlled onChange={onChange} />);
    const text = screen.getByLabelText('Primary');
    fireEvent.change(text, { target: { value: '#a6' } });
    expect(text).toHaveAttribute('aria-invalid', 'true');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Primary colour picker')).toHaveValue('#2f6b7a');
  });

  it('drops unfinished text when the parent replaces the colour', () => {
    const { rerender } = render(<ColorInput label="Primary" onChange={() => {}} value="#2f6b7a" />);
    fireEvent.change(screen.getByLabelText('Primary'), { target: { value: '#a6' } });
    rerender(<ColorInput label="Primary" onChange={() => {}} value="#000000" />);
    expect(screen.getByLabelText('Primary')).toHaveValue('#000000');
    expect(screen.getByLabelText('Primary')).not.toHaveAttribute('aria-invalid');
  });

  it('keeps typing six digits when the parent echoes a shorthand colour', () => {
    render(<StatefulColorInput />);
    const text = screen.getByLabelText('Primary');
    fireEvent.change(text, { target: { value: '#abc' } });
    expect(text).toHaveValue('#abc');
    fireEvent.change(text, { target: { value: '#abcdef' } });
    expect(text).toHaveValue('#abcdef');
  });

  it('returns to the last colour on blur after partial text', () => {
    render(<ColorInput label="Primary" onChange={() => {}} value="#2f6b7a" />);
    const text = screen.getByLabelText('Primary');
    fireEvent.change(text, { target: { value: '#a6' } });
    fireEvent.blur(text);
    expect(text).toHaveValue('#2f6b7a');
  });

  it('takes an aria-label when there is no visible label', () => {
    render(<ColorInput aria-label="Accent" onChange={() => {}} value="#a65f33" />);
    expect(screen.getByLabelText('Accent')).toHaveValue('#a65f33');
    expect(screen.getByLabelText('Accent colour picker')).toBeInTheDocument();
  });
});
