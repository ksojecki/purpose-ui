import { formatHex } from 'culori';
import { contrastRatio, mixOklab, mixOver, oklchOf } from './color';
import { CHART_SLOTS, THEME_TOKENS, type ThemeTokens } from './tokens';
import type { ContrastTarget, Scheme, ThemeConfig } from './config';
import { SEED_ROLES, STATUS_ROLES } from './roles';
import { hardestNavbarBackground } from './navbarTokens';

export const TEXT_THRESHOLD: Record<ContrastTarget, number> = { AA: 4.5, AAA: 7 };
export const BOUNDARY_THRESHOLD = 3;
/** Share of primary in `--focus-ring-color` (see `theme.css`). */
export const FOCUS_RING_SHARE = 0.7;

export interface ContrastPair {
  scheme: Scheme;
  /** Readable pair name, such as `primary-content on primary`. */
  name: string;
  foreground: string;
  background: string;
  ratio: number;
  threshold: number;
  pass: boolean;
  kind: 'text' | 'boundary';
}

function isOpaqueColor(value: string | undefined): value is string {
  // culori also reads bare hex such as `fff`, which CSS does not.
  if (!value || /^[0-9a-f]{3,8}$/i.test(value)) {
    return false;
  }
  try {
    const color = oklchOf(value);
    return color.alpha === undefined || color.alpha === 1;
  } catch {
    return false;
  }
}

type PairSpec = [
  name: string,
  foreground: string | undefined,
  background: string | undefined,
  threshold: number,
  kind: ContrastPair['kind'],
];

/** Heading and side nav marker pairs, for themes that set those tokens (from `headingColor` or overrides). */
function headingPairs(tokens: ThemeTokens, threshold: number): PairSpec[] {
  const pairs: PairSpec[] = [];
  if (tokens['heading-ink'] !== undefined) {
    pairs.push(
      [
        'heading-ink on base-100',
        tokens['heading-ink'],
        tokens['color-base-100'],
        threshold,
        'text',
      ],
      [
        'heading-ink on base-200',
        tokens['heading-ink'],
        tokens['color-base-200'],
        threshold,
        'text',
      ],
    );
  }
  if (tokens['nav-marker'] !== undefined) {
    pairs.push([
      'nav-marker on base-100',
      tokens['nav-marker'],
      tokens['color-base-100'],
      BOUNDARY_THRESHOLD,
      'boundary',
    ]);
  }
  return pairs;
}

function requiredPairs(tokens: ThemeTokens, threshold: number): PairSpec[] {
  return [
    ...headingPairs(tokens, threshold),
    ...[...SEED_ROLES, ...STATUS_ROLES].map((role): PairSpec => [
      `${role}-content on ${role}`,
      tokens[`color-${role}-content`],
      tokens[`color-${role}`],
      threshold,
      'text',
    ]),
    ...(['100', '200', '300'] as const).map((step): PairSpec => [
      `base-content on base-${step}`,
      tokens['color-base-content'],
      tokens[`color-base-${step}`],
      threshold,
      'text',
    ]),
    ['ink-muted on base-100', tokens['ink-muted'], tokens['color-base-100'], threshold, 'text'],
    ['ink-muted on base-200', tokens['ink-muted'], tokens['color-base-200'], threshold, 'text'],
    [
      'navbar-content on navbar-bg',
      tokens['navbar-content'],
      tokens['navbar-bg'],
      threshold,
      'text',
    ],
    ...[...SEED_ROLES, ...STATUS_ROLES].flatMap((role): PairSpec[] => [
      [
        `${role}-ink on base-100`,
        tokens[`color-${role}-ink`],
        tokens['color-base-100'],
        threshold,
        'text',
      ],
      [
        `${role}-ink on base-200`,
        tokens[`color-${role}-ink`],
        tokens['color-base-200'],
        threshold,
        'text',
      ],
    ]),
    ...CHART_SLOTS.map((slot): PairSpec => [
      `chart-${slot}-content on chart-${slot}`,
      tokens[`chart-${slot}-content`],
      tokens[`chart-${slot}`],
      threshold,
      'text',
    ]),
    [
      'control-border on base-100',
      tokens['control-border'],
      tokens['color-base-100'],
      BOUNDARY_THRESHOLD,
      'boundary',
    ],
  ];
}

/** A pair whose colours are not opaque cannot be measured, so it is reported as failing with ratio 0. */
function measure(
  scheme: Scheme,
  [name, foreground, background, threshold, kind]: PairSpec,
): ContrastPair {
  const measurable = isOpaqueColor(foreground) && isOpaqueColor(background);
  const ratio = measurable ? contrastRatio(foreground, background) : 0;
  return {
    scheme,
    name,
    foreground: foreground ?? '',
    background: background ?? '',
    ratio,
    threshold,
    pass: ratio >= threshold,
    kind,
  };
}

// CSS whitespace only: `\s` would also accept a non-breaking space, which CSS reads as part of the name.
// The fallback is ignored: a theme token resolves to the theme's value, and any other variable (such as a
// shared one) is not measurable here, so it fails the check instead of passing on a guess. A fallback must
// have balanced brackets and no var() in any letter case, which could form a cycle the browser would invalidate.
const CSS_ALIAS =
  /^[ \t\n\r\f]*var\([ \t\n\r\f]*--([a-z0-9-]+)[ \t\n\r\f]*(?:,((?:[^()[\]{}]|\([^()[\]{}]*\))*))?\)[ \t\n\r\f]*$/;

/** Follows `var(--token)` aliases, with or without a fallback, to the theme's own value, as the browser would. */
function resolveAlias(value: string | undefined, tokens: ThemeTokens) {
  let current = value;
  for (let depth = 0; depth < THEME_TOKENS.length; depth += 1) {
    const alias = CSS_ALIAS.exec(current ?? '');
    if (!alias || /var\(/i.test(alias[2] ?? '')) {
      break;
    }
    current = tokens[alias[1] as keyof ThemeTokens];
  }
  return current;
}

/** A colour token followed through its aliases, or undefined when the result is not an opaque colour. */
export function measurableColour(token: keyof ThemeTokens, tokens: ThemeTokens) {
  const value = resolveAlias(tokens[token], tokens);
  return isOpaqueColor(value) ? value : undefined;
}

/**
 * A share token such as `role-soft-share`, following aliases to a plain percentage from 0% to 100%.
 * Anything else (a calc(), a unit, a shared variable) cannot be measured here, so it gives undefined.
 */
function shareOf(token: 'role-soft-share' | 'highlight-share', tokens: ThemeTokens) {
  const value = resolveAlias(tokens[token], tokens) ?? '';
  // CSS number syntax: optional sign, a leading-dot fraction such as `.5`, and an exponent.
  const match = /^[ \t\n\r\f]*([+-]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?)%[ \t\n\r\f]*$/i.exec(value);
  if (!match) {
    return undefined;
  }
  const percent = Number(match[1]);
  return percent >= 0 && percent <= 100 ? percent / 100 : undefined;
}

/**
 * `foreground` on `color-mix(in oklab, top share, bottom)`, measured on the unrounded mix the browser
 * paints. A colour or share that cannot be read makes the pair fail with ratio 0.
 */
function mixPair(
  scheme: Scheme,
  name: string,
  foreground: string | undefined,
  mix: { top: string | undefined; share: number | undefined; bottom: string | undefined },
  threshold: number,
): ContrastPair {
  const { top, share, bottom } = mix;
  if (
    share === undefined ||
    !isOpaqueColor(foreground) ||
    !isOpaqueColor(top) ||
    !isOpaqueColor(bottom)
  ) {
    return measure(scheme, [name, foreground, undefined, threshold, 'text']);
  }
  const painted = mixOklab(top, share, bottom);
  const ratio = contrastRatio(foreground, painted);
  return {
    scheme,
    name,
    foreground,
    background: formatHex(painted),
    ratio,
    threshold,
    pass: ratio >= threshold,
    kind: 'text',
  };
}

/** Each role's ink on its soft token, and base-content on the selection highlight, as `theme.css` paints them. */
function mixPairs(scheme: Scheme, tokens: ThemeTokens, threshold: number): ContrastPair[] {
  const bottom = resolveAlias(tokens['color-base-100'], tokens);
  const softShare = shareOf('role-soft-share', tokens);
  const soft = [...SEED_ROLES, ...STATUS_ROLES].map((role) =>
    mixPair(
      scheme,
      `${role}-ink on ${role}-soft`,
      resolveAlias(tokens[`color-${role}-ink`], tokens),
      { top: resolveAlias(tokens[`color-${role}`], tokens), share: softShare, bottom },
      threshold,
    ),
  );
  const highlight = mixPair(
    scheme,
    'base-content on highlight',
    resolveAlias(tokens['color-base-content'], tokens),
    {
      top: resolveAlias(tokens['color-accent'], tokens),
      share: shareOf('highlight-share', tokens),
      bottom,
    },
    threshold,
  );
  // At 0% the highlight is base-100 itself, so selected text looks unselected even though it reads.
  const invisible = highlight.pass && highlight.background === formatHex(bottom);
  return [...soft, invisible ? { ...highlight, pass: false } : highlight];
}

/**
 * navbar-content on its hardest background: the bar lightened or darkened by the paper texture, with
 * or without the current link's pill, as `theme.css` paints them.
 */
function navbarPillPair(scheme: Scheme, tokens: ThemeTokens, threshold: number): ContrastPair {
  const content = resolveAlias(tokens['navbar-content'], tokens);
  const bar = resolveAlias(tokens['navbar-bg'], tokens);
  const name = 'navbar-content on textured navbar and current link';
  if (!isOpaqueColor(content) || !isOpaqueColor(bar)) {
    return measure(scheme, [name, content, undefined, threshold, 'text']);
  }
  const { background, ratio } = hardestNavbarBackground(content, bar);
  return {
    scheme,
    name,
    foreground: content,
    background,
    ratio,
    threshold,
    pass: ratio >= threshold,
    kind: 'text',
  };
}

export function contrastReport(
  config: ThemeConfig,
  scheme: Scheme,
  tokens: ThemeTokens,
): ContrastPair[] {
  const pairs = requiredPairs(tokens, TEXT_THRESHOLD[config.contrast ?? 'AA']);
  const primary = resolveAlias(tokens['color-primary'], tokens);
  const base100 = resolveAlias(tokens['color-base-100'], tokens);
  const report = pairs.map(([name, foreground, background, threshold, kind]) =>
    measure(scheme, [
      name,
      resolveAlias(foreground, tokens),
      resolveAlias(background, tokens),
      threshold,
      kind,
    ]),
  );
  const withSoft = [
    ...report,
    ...mixPairs(scheme, tokens, TEXT_THRESHOLD[config.contrast ?? 'AA']),
    navbarPillPair(scheme, tokens, TEXT_THRESHOLD[config.contrast ?? 'AA']),
  ];
  if (!isOpaqueColor(primary) || !isOpaqueColor(base100)) {
    return [
      ...withSoft,
      measure(scheme, [
        'focus ring on base-100',
        undefined,
        base100,
        BOUNDARY_THRESHOLD,
        'boundary',
      ]),
    ];
  }
  // Measured on the unrounded mix, which is what the browser paints.
  const ring = mixOver(primary, FOCUS_RING_SHARE, base100);
  const ratio = contrastRatio(ring, base100);
  return [
    ...withSoft,
    {
      scheme,
      name: 'focus ring on base-100',
      foreground: formatHex(ring),
      background: base100,
      ratio,
      threshold: BOUNDARY_THRESHOLD,
      pass: ratio >= BOUNDARY_THRESHOLD,
      kind: 'boundary',
    },
  ];
}
