import { chartTokens } from './chartTokens';
import type { ContrastTarget, Scheme } from './config';
import { TEXT_THRESHOLD } from './contrast';
import { inkTokens, shareTokens } from './inkTokens';
import type { ThemeTokens } from './tokens';

/**
 * Ink, chart and share tokens for a palette whose role and base colours are already set, such as a
 * hand-written built-in palette. Uses the role fills as chart seeds.
 */
function derivedPaletteTokens(
  palette: ThemeTokens,
  scheme: Scheme,
  contrast: ContrastTarget = 'AA',
): ThemeTokens {
  const read = (token: keyof ThemeTokens) => {
    const value = palette[token];
    if (value === undefined) {
      throw new Error(`The palette has no --${token}.`);
    }
    return value;
  };
  const ctx = {
    scheme,
    threshold: TEXT_THRESHOLD[contrast],
    base100: read('color-base-100'),
    base200: read('color-base-200'),
    towardsInk: scheme === 'light' ? (-1 as const) : (1 as const),
  };
  const colours = {
    primary: read('color-primary'),
    secondary: read('color-secondary'),
    accent: read('color-accent'),
  };
  return {
    ...inkTokens(palette, ctx),
    ...chartTokens(colours, scheme, ctx.threshold),
    ...shareTokens(scheme, {
      accent: colours.accent,
      base100: ctx.base100,
      baseContent: read('color-base-content'),
      threshold: ctx.threshold,
    }),
  };
}

const START = '/* derived:start (scripts/palette-tokens.mts) */';
const END = '/* derived:end */';
const THEME_BLOCK = /(@plugin "daisyui\/theme" \{\n)([\s\S]*?)(\n\})/g;
const DECLARATION = /^\s*--([a-z0-9-]+):\s*([^;]+);/gm;

function declaredTokens(block: string): ThemeTokens {
  const tokens: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(DECLARATION)) {
    tokens[name] = value.trim();
  }
  return tokens;
}

function withoutDerived(body: string) {
  const start = body.indexOf(START);
  if (start === -1) {
    return body;
  }
  const end = body.indexOf(END, start);
  if (end === -1) {
    throw new Error(`A palette block has "${START}" without "${END}".`);
  }
  return `${body.slice(0, start).trimEnd()}${body.slice(end + END.length)}`;
}

function schemeOf(body: string): Scheme {
  return /color-scheme:\s*dark/.test(body) ? 'dark' : 'light';
}

function derivedSection(body: string) {
  const derived = derivedPaletteTokens(declaredTokens(body), schemeOf(body));
  const lines = Object.entries(derived).map(([token, value]) => `  --${token}: ${value};`);
  return [`  ${START}`, ...lines, `  ${END}`].join('\n');
}

/**
 * The palette CSS with its derived ink, chart and share tokens recomputed from its own role and
 * base colours. The tokens sit between marker comments at the end of each theme block, so hand-tuned
 * values elsewhere in the block are left alone.
 */
export function withDerivedTokens(css: string) {
  return css.replace(THEME_BLOCK, (_, open: string, body: string, close: string) => {
    const kept = withoutDerived(body).trimEnd();
    return `${open}${kept}\n\n${derivedSection(kept)}${close}`;
  });
}
