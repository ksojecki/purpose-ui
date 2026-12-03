import { describe, expect, it } from 'vitest';
import { widestGapMiddle } from './chartTokens';

describe('widestGapMiddle', () => {
  it('splits the widest gap', () => {
    expect(widestGapMiddle([0, 90, 180])).toBe(270);
  });

  it('takes the first of gaps that differ only by float noise', () => {
    expect(widestGapMiddle([0, 120, 240])).toBe(60);
    expect(widestGapMiddle([0, 120, 240 + 1e-9])).toBe(60);
  });
});
