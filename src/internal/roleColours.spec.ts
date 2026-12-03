import { readFileSync } from 'node:fs';

const css = readFileSync('theme.css', 'utf8');

describe('navigation colours in theme.css', () => {
  it('marks the active tab with the secondary ink', () => {
    expect(css).toMatch(
      /\.tabs-border > \.tab:is\(\.tab-active[^{]*\{[^}]*--tab-border-color: var\(--color-secondary-ink, var\(--color-secondary\)\)/,
    );
  });

  it('puts the current menu item on the primary soft tint with primary ink', () => {
    expect(css).toMatch(
      /\.menu \{\s*--menu-active-bg: var\(--color-primary-soft\);\s*--menu-active-fg: var\(--color-primary-ink, var\(--color-primary\)\);/,
    );
  });
});

describe('date picker colours in theme.css', () => {
  it('paints the selected day with the accent fill and content', () => {
    expect(css).toMatch(
      /\.cally ::part\(selected\),\s*\.cally ::part\(selected\):hover \{\s*color: var\(--color-accent-content\);\s*background: var\(--color-accent\);/,
    );
  });
});

describe('pressed soft buttons in theme.css', () => {
  it('leaves pressed and active soft buttons to daisyUI, which fills them and sets content text', () => {
    const restRules = css.match(/\.btn-soft[^{]*:not\(:hover[^)]*\)/g) ?? [];
    expect(restRules.length).toBeGreaterThan(0);
    for (const rule of restRules) {
      expect(rule).toContain(".btn-active, [aria-pressed='true']");
    }
  });
});
