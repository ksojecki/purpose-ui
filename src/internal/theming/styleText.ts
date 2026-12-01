import type { GeneratedTheme } from '../theme-generator/derive';
import { SCHEMES, type Scheme } from '../theme-generator/roles';
import { THEME_TOKENS } from '../theme-generator/tokens';

// Same formulas as the `:root` rules in theme.css, redeclared so a nested scope gets its own values.
const DERIVED = [
  '--overlay-backdrop: var(--overlay-scrim, color-mix(in srgb, var(--color-base-content) 25%, transparent));',
  '--focus-ring-color: color-mix(in srgb, var(--color-primary) 70%, transparent);',
];

function rule(theme: GeneratedTheme, scheme: Scheme) {
  const name = scheme === 'light' ? theme.name : `${theme.name}-dark`;
  const tokens = theme[scheme];
  const lines = THEME_TOKENS.flatMap((token) =>
    tokens[token] === undefined ? [] : [`  --${token}: ${tokens[token]};`],
  );
  return [
    `[data-theme="${name}"] {`,
    `  color-scheme: ${scheme};`,
    ...lines,
    ...DERIVED.map((line) => `  ${line}`),
    '}',
  ].join('\n');
}

/**
 * Plain CSS rules for `[data-theme="<name>"]` and `[data-theme="<name>-dark"]` that the browser can apply
 * without a Tailwind build.
 */
export function themeStyleText(theme: GeneratedTheme) {
  return `${SCHEMES.map((scheme) => rule(theme, scheme)).join('\n\n')}\n`;
}
