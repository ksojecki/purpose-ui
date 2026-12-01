import { isNewerVersion } from './isNewerVersion';

describe('isNewerVersion', () => {
  it.each([
    ['0.5.0-next.20261201120000', '0.4.0', true],
    ['0.4.0-next.20261201120000', '0.4.0', false],
    ['0.4.0', '0.4.0', false],
    ['0.4.1', '0.4.0', true],
    ['1.0.0-next.20261201120000', '0.12.3', true],
    ['0.4.0-next.20261202000000', '0.4.0-next.20261201000000', true],
  ])('%s is newer than %s: %s', (candidate, current, expected) => {
    expect(isNewerVersion(candidate, current)).toBe(expected);
  });
});
