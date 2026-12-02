import { describe, expect, it } from 'vitest';
import { formatOverrides, parseOverrideLines } from './ShapeControls';

describe('override lines', () => {
  it('round-trips token: value lines and skips blank ones', () => {
    const overrides = parseOverrideLines(
      'color-primary: #1f5f6b\n\nnavbar-bg: oklch(0.3 0.05 200)',
    );
    expect(overrides).toEqual({ 'color-primary': '#1f5f6b', 'navbar-bg': 'oklch(0.3 0.05 200)' });
    expect(formatOverrides(overrides)).toBe(
      'color-primary: #1f5f6b\nnavbar-bg: oklch(0.3 0.05 200)',
    );
  });

  it('keeps a line without a colon as a token with no value, for the parser to report', () => {
    expect(parseOverrideLines('color-primary: #000\nnavbar-bg')).toEqual({
      'color-primary': '#000',
      'navbar-bg': '',
    });
  });

  it('shows a multiline value on one line', () => {
    expect(formatOverrides({ 'color-primary': 'oklch(\n  0.5 0.1 200\n)' })).toBe(
      'color-primary: oklch( 0.5 0.1 200 )',
    );
  });
});
