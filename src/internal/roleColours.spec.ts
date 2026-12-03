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

describe('link colours in theme.css', () => {
  it("sets role ink inside daisyUI's link layer, below text colour utilities", () => {
    const block = css.slice(css.indexOf('@layer daisyui.l1.l2 {'));
    expect(css).toMatch(/@layer utilities \{\s*@layer daisyui\.l1\.l2 \{\s*\.link-primary,/);
    expect(block).toMatch(
      /\.link-primary,\s*\.link-primary:hover \{\s*color: var\(--color-primary-ink, var\(--color-primary\)\);/,
    );
    expect(css).not.toMatch(/^\.link-primary \{/m);
  });
});

describe('checked radio and switch colours in theme.css', () => {
  it('paints the checked dot and knob with the accent ink, which reads on base-100', () => {
    expect(css).toMatch(
      /\.radio-accent,\s*\.toggle-accent:checked,\s*\.toggle-accent\[aria-checked='true'\] \{\s*--input-color: var\(--color-accent-ink, var\(--color-accent\)\);/,
    );
  });
});

describe('navbar focus in theme.css', () => {
  it('outlines focused navbar controls in navbar-content, outside popovers', () => {
    expect(css).toMatch(
      /\.paper-navbar :focus-visible:not\(\[popover\] \*\) \{\s*outline-color: var\(--navbar-content\);/,
    );
  });

  it('does the same for megamenu triggers from md, where the megamenu is the inline bar', () => {
    expect(css).toMatch(
      /@media \(width >= 48rem\) \{\s*\.paper-navbar \.megamenu > :focus-visible \{\s*outline-color: var\(--navbar-content\);/,
    );
  });
});
