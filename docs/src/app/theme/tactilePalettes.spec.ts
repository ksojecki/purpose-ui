import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tactilePalettesCss } from './tactilePalettes';

describe('tactilePalettesCss', () => {
  it('matches src/tactile-palettes.css', () => {
    const file = readFileSync(join(process.cwd(), 'src/tactile-palettes.css'), 'utf8');
    expect(file, 'run pnpm --filter @ksojecki/purpose-ui-docs tactile:write').toBe(
      tactilePalettesCss(),
    );
  });

  it('scopes a light and a dark rule to every built-in palette', () => {
    const css = tactilePalettesCss();
    for (const name of ['generic', 'budget', 'traffic', 'roadsign']) {
      expect(css).toContain(`[data-theme='${name}'][data-style='tactile'] {`);
      expect(css).toContain(`[data-theme='${name}-dark'][data-style='tactile'] {`);
    }
  });

  it('sets the depth tokens and leaves the colours alone', () => {
    const css = tactilePalettesCss();
    expect(css).toContain('--action-shadow:');
    expect(css).toContain('--recessed-shadow:');
    expect(css).not.toContain('--color-primary:');
  });
});
