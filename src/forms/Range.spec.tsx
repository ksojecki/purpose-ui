import { fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { vi } from 'vitest';
import { Range } from './Range';

const noop = vi.fn<(value: number) => void>();
const ratioOf = (slider: HTMLElement) => slider.style.getPropertyValue('--range-ratio');

describe('Range', () => {
  it('marks itself for the theme rules and passes the value position', () => {
    render(<Range label="Volume" max={100} min={0} onChange={noop} value={40} />);

    const slider = screen.getByRole('slider', { name: 'Volume' });
    expect(slider.classList.contains('purpose-range')).toBe(true);
    expect(slider.classList.contains('range')).toBe(true);
    expect(ratioOf(slider)).toBe('0.4');
  });

  it('places the ratio between any min and max and clamps it', () => {
    const { rerender } = render(
      <Range label="Balance" max={10} min={-10} onChange={noop} value={-10} />,
    );
    const slider = screen.getByRole('slider', { name: 'Balance' });
    expect(ratioOf(slider)).toBe('0');

    rerender(<Range label="Balance" max={10} min={-10} onChange={noop} value={5} />);
    expect(ratioOf(slider)).toBe('0.75');

    rerender(<Range label="Balance" max={10} min={-10} onChange={noop} value={30} />);
    expect(ratioOf(slider)).toBe('1');

    rerender(<Range label="Balance" max={5} min={5} onChange={noop} value={5} />);
    expect(ratioOf(slider)).toBe('0');
  });

  it('reports the new value as a number', () => {
    const onChange = vi.fn<(value: number) => void>();
    render(<Range label="Volume" max={100} min={0} onChange={onChange} value={40} />);

    fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '41' } });

    expect(onChange).toHaveBeenCalledWith(41);
  });

  it('falls back to daisyUI whenever range-knob is unset', () => {
    const css = readFileSync('theme.css', 'utf8');
    const start = css.indexOf(' * Range shape.');
    const section = css.slice(start, css.indexOf('@media (forced-colors: active)', start));

    // No fallback on the switch: unset, every derived value is invalid and the property reverts.
    expect(section).toContain('var(--range-knob)');
    expect(section).not.toMatch(/var\(--range-knob,/);
    const declarations =
      section.match(
        /^\s+(?:height|background-image|border-width|box-shadow|--range-fill):[^;]+;/gm,
      ) ?? [];
    expect(declarations.length).toBeGreaterThanOrEqual(9);
    for (const declaration of declarations) {
      expect(declaration).toContain('revert-layer)');
    }
    expect(css).toMatch(
      /\.purpose-range\[dir='rtl'\] \{\s*--range-knob-groove: linear-gradient\(\s*to left,/,
    );
  });

  it('keeps a real knob border in forced colours', () => {
    const css = readFileSync('theme.css', 'utf8');

    expect(css).toMatch(
      /@media \(forced-colors: active\) \{\s*\.purpose-range \{\s*--range-knob-border: max\(1px,/,
    );
  });
});
