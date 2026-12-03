import { readFileSync } from 'node:fs';
import { DERIVED_DECLARATIONS } from './derivedCss';

const themeCss = readFileSync('theme.css', 'utf8');

describe('DERIVED_DECLARATIONS', () => {
  it.each(DERIVED_DECLARATIONS)('matches theme.css: %s', (declaration) => {
    // theme.css may wrap long values over several lines.
    const flat = themeCss.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')');
    expect(flat).toContain(declaration);
  });

  it('defines a soft token for every role', () => {
    for (const role of [
      'primary',
      'secondary',
      'accent',
      'neutral',
      'info',
      'success',
      'warning',
      'error',
    ]) {
      expect(themeCss).toContain(`--color-${role}-soft:`);
    }
  });

  it('paints selection and mark with the highlight', () => {
    expect(themeCss).toMatch(/::selection \{[^}]*var\(--color-highlight\)/);
    expect(themeCss).toMatch(/mark \{[^}]*var\(--color-highlight\)/);
  });
});
