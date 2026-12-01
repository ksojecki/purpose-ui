import { describe, expect, it } from 'vitest';
import { formatOverrides, parseOverrideLines } from './ShapeControls';

describe('override lines', () => {
  it('round-trips token: value lines and skips blank ones', () => {
    const text = 'color-primary: #1f5f6b\n\nnavbar-bg: oklch(0.3 0.05 200)';
    const parsed = parseOverrideLines(text);
    expect(parsed).toEqual({
      overrides: { 'color-primary': '#1f5f6b', 'navbar-bg': 'oklch(0.3 0.05 200)' },
    });
    expect('overrides' in parsed && formatOverrides(parsed.overrides)).toBe(
      'color-primary: #1f5f6b\nnavbar-bg: oklch(0.3 0.05 200)',
    );
  });

  it('names the first line without a token', () => {
    expect(parseOverrideLines('color-primary: #000\n#fff')).toEqual({ badLine: 2 });
  });
});
