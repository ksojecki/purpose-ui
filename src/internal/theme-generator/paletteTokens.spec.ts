import { readdirSync, readFileSync } from 'node:fs';
import { withDerivedTokens } from './paletteTokens';

const palettes = readdirSync('themes').filter((name) => name.endsWith('.css'));

describe('withDerivedTokens', () => {
  it.each(palettes)('finds themes/%s up to date (run node scripts/palette-tokens.mts)', (name) => {
    const css = readFileSync(`themes/${name}`, 'utf8');
    expect(withDerivedTokens(css)).toBe(css);
  });

  it('replaces an old derived section instead of adding a second one', () => {
    const css = readFileSync('themes/generic.css', 'utf8');
    const twice = withDerivedTokens(withDerivedTokens(css));
    expect(twice.match(/derived:start/g)).toHaveLength(2);
  });
});
