import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { Switch } from './Switch';

describe('Switch', () => {
  it('renders a labelled toggle without messages', () => {
    render(<Switch label="Notifications" />);

    const toggle = screen.getByLabelText('Notifications');
    expect(toggle.getAttribute('type')).toBe('checkbox');
    expect(toggle.className).toBe('toggle toggle-sm toggle-accent');
    expect(toggle.getAttribute('aria-invalid')).toBeNull();
    expect(toggle.getAttribute('aria-describedby')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('marks an errored toggle and links the error and hint', () => {
    render(<Switch error="Must be on" hint="Needed for alerts" label="Alerts" />);

    const toggle = screen.getByLabelText('Alerts');
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('Must be on');
    expect(toggle.className).toContain('toggle-error');
    expect(toggle.getAttribute('aria-invalid')).toBe('true');
    expect(toggle.getAttribute('aria-describedby')).toBe(
      [screen.getByText('Needed for alerts').id, alert.id].join(' '),
    );
  });

  it('keeps a caller description and toggles the value', () => {
    render(<Switch aria-describedby="external" label="Dark mode" />);

    const toggle = screen.getByLabelText('Dark mode') as HTMLInputElement;
    expect(toggle.getAttribute('aria-describedby')).toBe('external');
    expect(toggle.checked).toBe(false);
  });

  it('pads the knob by whole pixels, so it sits in the middle of the track', () => {
    const css = readFileSync('theme.css', 'utf8');

    // daisyUI's 12.5% gives 2.5px at toggle-sm, which the browser snaps to 3px above and 2px below.
    expect(css).toMatch(
      /@supports \(padding: round\(nearest, 1em, 1px\)\) \{\s*\.toggle \{\s*--toggle-p: round\(nearest, calc\(var\(--size\) \* 0\.125\), 1px\);/,
    );
  });

  it('keeps the Tactile knob and recess even top to bottom', () => {
    const css = readFileSync('theme.css', 'utf8');

    expect(css).toMatch(/--toggle-cap-recess: inset 0 0 calc\(var\(--choice-cap\) \* 2px\)/);
    // A light top that fades out by the middle, with no darker bottom.
    expect(css).toMatch(/--toggle-cap-face: linear-gradient\([\s\S]*?\),\s*transparent 50%\s*\);/);
    expect(css).toContain('0 0 1.5px var(--toggle-cap-ink)');
  });
});
