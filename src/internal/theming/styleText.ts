import type { GeneratedTheme } from '../theme-generator/derive';
import { SCHEMES, type Scheme } from '../theme-generator/roles';
import { DERIVED_DECLARATIONS } from '../theme-generator/derivedCss';
import { THEME_TOKENS } from '../theme-generator/tokens';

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
    ...DERIVED_DECLARATIONS.map((line) => `  ${line}`),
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
