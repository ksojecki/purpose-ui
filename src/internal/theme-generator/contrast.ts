import { formatHex } from 'culori';
import { contrastRatio, mixOklab, mixOver, oklchOf } from './color';
import { CHART_SLOTS, THEME_TOKENS, type ThemeTokens } from './tokens';
import type { ContrastTarget, Scheme, ThemeConfig } from './config';
import { SEED_ROLES, STATUS_ROLES } from './roles';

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

function requiredPairs(tokens: ThemeTokens, threshold: number): PairSpec[] {
  return [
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

/** Share of a role in its soft token, read from `role-soft-share` such as `16%`. */
function softShare(tokens: ThemeTokens) {
  const percent = Number.parseFloat(tokens['role-soft-share'] ?? '');
  return Number.isFinite(percent) ? percent / 100 : 0;
}

/** Each role's ink on `color-mix(in oklab, role share, base-100)`, the soft token `theme.css` paints. */
function softInkPairs(scheme: Scheme, tokens: ThemeTokens, threshold: number): ContrastPair[] {
  const base100 = resolveAlias(tokens['color-base-100'], tokens);
  return [...SEED_ROLES, ...STATUS_ROLES].map((role) => {
    const fill = resolveAlias(tokens[`color-${role}`], tokens);
    const ink = resolveAlias(tokens[`color-${role}-ink`], tokens);
    const soft =
      isOpaqueColor(fill) && isOpaqueColor(base100)
        ? mixOklab(fill, softShare(tokens), base100)
        : undefined;
    return measure(scheme, [`${role}-ink on ${role}-soft`, ink, soft, threshold, 'text']);
  });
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
    ...softInkPairs(scheme, tokens, TEXT_THRESHOLD[config.contrast ?? 'AA']),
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
