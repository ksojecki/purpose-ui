import { contrastRatio, hexOf, mixOver, oklchOf, rgbAlpha } from './color';
import {
  BOUNDARY_THRESHOLD,
  FOCUS_RING_SHARE,
  TEXT_THRESHOLD,
  contrastReport,
  type ContrastPair,
} from './contrast';
import type { RadiusValues, Scheme, ThemeConfig } from './config';
import { SCHEMES, SEED_ROLES, STATUS_ROLES } from './roles';
import type { ThemeTokens } from './tokens';

const STEP = 0.005;
const MIN_L = 0.1;
const MAX_L = 0.95;
/** Below this chroma a seed's hue is noise. */
const ACHROMATIC = 0.02;
const DARK_FILL_L = 0.75;
const DARK_CHROMA_SHARE = 0.85;

/** Hues of the generic palette's status colours, used when a config leaves one out. */
const DEFAULT_STATUS_HUES: Record<(typeof STATUS_ROLES)[number], number> = {
  info: 250,
  success: 150,
  warning: 75,
  error: 25,
};

/** Corner radii in rem of each `shape.radius` preset. */
export const RADIUS_PRESET_VALUES: Readonly<
  Record<'sharp' | 'soft' | 'round', Readonly<RadiusValues>>
> = Object.freeze({
  sharp: Object.freeze({ selector: 0, field: 0, box: 0 }),
  soft: Object.freeze({ selector: 0.375, field: 0.375, box: 0.5 }),
  round: Object.freeze({ selector: 1, field: 0.75, box: 1 }),
});

const BASE_L: Record<Scheme, { 100: number; 200: number; 300: number; content: number }> = {
  light: { 100: 0.99, 200: 0.955, 300: 0.89, content: 0.24 },
  dark: { 100: 0.24, 200: 0.205, 300: 0.31, content: 0.93 },
};

export type { ContrastPair };

export interface GeneratedTheme {
  name: string;
  light: ThemeTokens;
  dark: ThemeTokens;
  report: ContrastPair[];
}

interface Seed {
  l: number;
  c: number;
  h: number | undefined;
}

function seedOf(color: string): Seed {
  const { l, c, h } = oklchOf(color);
  return { l, c, h: c < ACHROMATIC ? (h ?? 0) : h };
}

function rem(value: number) {
  return value === 0 ? '0rem' : `${value}rem`;
}

/**
 * Walks lightness from `start` in both directions in `STEP`s, nearest first, and returns the first value whose
 * colour passes `test`. Returns undefined when nothing between `MIN_L` and `MAX_L` passes.
 */
function nearestPassing(start: number, test: (l: number) => boolean) {
  const steps = Math.ceil((MAX_L - MIN_L) / STEP);
  for (let i = 0; i <= steps; i += 1) {
    for (const l of i === 0 ? [start] : [start - i * STEP, start + i * STEP]) {
      if (l >= MIN_L && l <= MAX_L && test(l)) {
        return l;
      }
    }
  }
  return undefined;
}

/** Walks lightness from `start` towards `direction` until `test` passes; stops at the bound. */
function walk(start: number, direction: 1 | -1, test: (l: number) => boolean) {
  let l = Math.min(MAX_L, Math.max(MIN_L, start));
  while (l >= MIN_L && l <= MAX_L) {
    if (test(l)) {
      return l;
    }
    l += direction * STEP;
  }
  return Math.min(MAX_L, Math.max(MIN_L, l));
}

function contentFor(h: number | undefined, c: number) {
  return {
    lightInk: hexOf(0.99, Math.min(c, 0.01), h),
    darkInk: hexOf(0.2, Math.min(c, 0.02), h),
  };
}

/** A role fill and its content colour; the content is re-chosen at every lightness so the pair stays readable. */
function deriveRole(
  scheme: Scheme,
  seed: Seed,
  threshold: number,
  extra: (fill: string) => boolean = () => true,
) {
  const c = scheme === 'light' ? seed.c : seed.c * DARK_CHROMA_SHARE;
  const start = scheme === 'light' ? Math.min(seed.l, 0.62) : DARK_FILL_L;
  const { lightInk, darkInk } = contentFor(seed.h, c);
  const pick = (fill: string) =>
    contrastRatio(fill, lightInk) >= contrastRatio(fill, darkInk) ? lightInk : darkInk;
  const passes = (l: number) => {
    const fill = hexOf(l, c, seed.h);
    return contrastRatio(fill, pick(fill)) >= threshold && extra(fill);
  };
  const l = nearestPassing(start, passes) ?? start;
  const fill = hexOf(l, c, seed.h);
  return { fill, content: pick(fill) };
}

function defaultStatusSeed(role: (typeof STATUS_ROLES)[number], config: ThemeConfig): Seed {
  const seeds = SEED_ROLES.filter((seedRole) => seedRole !== 'neutral').map((seedRole) =>
    seedOf(config.colors[seedRole]),
  );
  const chroma = seeds.reduce((sum, seed) => sum + seed.c, 0) / seeds.length;
  return { l: 0.55, c: Math.max(chroma, 0.08), h: DEFAULT_STATUS_HUES[role] };
}

/** Values shared by every token of one scheme. */
interface SchemeContext {
  scheme: Scheme;
  threshold: number;
  neutral: Seed;
  base100: string;
  base200: string;
  base300: string;
  /** Lightness direction that moves away from the base colours. */
  towardsInk: 1 | -1;
}

function schemeContext(config: ThemeConfig, scheme: Scheme): SchemeContext {
  const neutral = seedOf(config.colors.neutral);
  const baseC = Math.min(neutral.c, 0.012);
  const L = BASE_L[scheme];
  return {
    scheme,
    threshold: TEXT_THRESHOLD[config.contrast ?? 'AA'],
    neutral,
    base100: hexOf(L[100], baseC, neutral.h),
    base200: hexOf(L[200], baseC, neutral.h),
    base300: hexOf(L[300], baseC, neutral.h),
    towardsInk: scheme === 'light' ? -1 : 1,
  };
}

/** The neutral tint, at `chroma`, that is nearest to `start` and reaches `target` on every background. */
function neutralInk(
  ctx: SchemeContext,
  chroma: number,
  start: number,
  target: number,
  backgrounds: string[],
) {
  const c = Math.min(ctx.neutral.c, chroma);
  const l = walk(start, ctx.towardsInk, (candidate) =>
    backgrounds.every(
      (background) => contrastRatio(hexOf(candidate, c, ctx.neutral.h), background) >= target,
    ),
  );
  return hexOf(l, c, ctx.neutral.h);
}

function roleTokens(config: ThemeConfig, ctx: SchemeContext): ThemeTokens {
  const focusRing = (fill: string) =>
    contrastRatio(mixOver(fill, FOCUS_RING_SHARE, ctx.base100), ctx.base100) >= BOUNDARY_THRESHOLD;
  const tokens: ThemeTokens = {};
  for (const role of [...SEED_ROLES, ...STATUS_ROLES]) {
    const color = config.colors[role];
    const seed = color
      ? seedOf(color)
      : defaultStatusSeed(role as (typeof STATUS_ROLES)[number], config);
    const { fill, content } = deriveRole(
      ctx.scheme,
      seed,
      ctx.threshold,
      role === 'primary' ? focusRing : undefined,
    );
    tokens[`color-${role}`] = fill;
    tokens[`color-${role}-content`] = content;
  }
  return tokens;
}

function baseTokens(ctx: SchemeContext): ThemeTokens {
  const { base100, base200, base300 } = ctx;
  return {
    'color-base-100': base100,
    'color-base-200': base200,
    'color-base-300': base300,
    'color-base-content': neutralInk(ctx, 0.012, BASE_L[ctx.scheme].content, ctx.threshold, [
      base100,
      base200,
      base300,
    ]),
  };
}

function shapeTokens(config: ThemeConfig): ThemeTokens {
  const radius = config.shape?.radius ?? 'soft';
  const radii = typeof radius === 'string' ? RADIUS_PRESET_VALUES[radius] : radius;
  return {
    'radius-selector': rem(radii.selector),
    'radius-field': rem(radii.field),
    'radius-box': rem(radii.box),
    'size-selector': '0.25rem',
    'size-field': '0.25rem',
    border: `${config.shape?.border ?? 1}px`,
    depth: '0',
    noise: '0',
  };
}

function surfaceTokens(config: ThemeConfig, ctx: SchemeContext): ThemeTokens {
  const light = ctx.scheme === 'light';
  const { neutral } = ctx;
  const paperC = Math.min(neutral.c, 0.02);
  const primary = seedOf(config.colors.primary);
  return {
    'paper-dark': hexOf(light ? 0.915 : 0.35, paperC, neutral.h),
    'paper-border': hexOf(light ? 0.82 : 0.39, paperC, neutral.h),
    'ink-muted': neutralInk(ctx, 0.03, BASE_L[ctx.scheme][200], ctx.threshold, [
      ctx.base100,
      ctx.base200,
    ]),
    'navbar-bg': hexOf(light ? 0.3 : 0.17, Math.min(primary.c, 0.05), primary.h),
    'navbar-content': hexOf(light ? 0.97 : 0.93, Math.min(primary.c, 0.01), primary.h),
    'control-border': neutralInk(ctx, 0.03, BASE_L[ctx.scheme][300], BOUNDARY_THRESHOLD, [
      ctx.base100,
    ]),
    'soft-ink-share': light ? '85%' : '100%',
  };
}

function lightShadowTokens(ctx: SchemeContext): ThemeTokens {
  const shadow = hexOf(0.21, Math.min(ctx.neutral.c, 0.04), ctx.neutral.h);
  const s = (alpha: number) => rgbAlpha(shadow, alpha);
  return {
    'paper-shadow': `0 1px 0 ${s(0.08)}, 0 3px 10px ${s(0.035)}`,
    'elevation-1': `0 1px 2px ${s(0.08)}`,
    'elevation-2': `0 2px 4px ${s(0.06)}, 0 6px 14px ${s(0.08)}`,
    'elevation-3': `0 8px 12px -4px ${s(0.1)}, 0 20px 28px -8px ${s(0.14)}`,
    'surface-highlight': 'rgb(255 255 255 / 0.5)',
  };
}

const DARK_SHADOW_TOKENS: ThemeTokens = {
  'paper-shadow': '0 1px 0 rgb(0 0 0 / 0.2), 0 3px 10px rgb(0 0 0 / 0.088)',
  'elevation-1': '0 1px 2px rgb(0 0 0 / 0.2)',
  'elevation-2': '0 2px 4px rgb(0 0 0 / 0.15), 0 6px 14px rgb(0 0 0 / 0.2)',
  'elevation-3': '0 8px 12px -4px rgb(0 0 0 / 0.25), 0 20px 28px -8px rgb(0 0 0 / 0.35)',
  'surface-highlight': 'rgb(255 255 255 / 0.04)',
  'overlay-scrim': 'rgb(0 0 0 / 0.5)',
};

function deriveScheme(config: ThemeConfig, scheme: Scheme): ThemeTokens {
  const ctx = schemeContext(config, scheme);
  return {
    ...roleTokens(config, ctx),
    ...baseTokens(ctx),
    ...shapeTokens(config),
    ...surfaceTokens(config, ctx),
    ...(scheme === 'light' ? lightShadowTokens(ctx) : DARK_SHADOW_TOKENS),
    ...config.overrides?.[scheme],
  };
}

/**
 * Derives the light and dark token sets for a parsed config and measures every required contrast pair.
 *
 * @example
 * ```ts
 * const theme = generateTheme(parseThemeConfig(json));
 * const failing = theme.report.filter((pair) => !pair.pass);
 * ```
 */
export function generateTheme(config: ThemeConfig): GeneratedTheme {
  const [light, dark] = SCHEMES.map((scheme) => deriveScheme(config, scheme));
  return {
    name: config.name,
    light,
    dark,
    report: [...contrastReport(config, 'light', light), ...contrastReport(config, 'dark', dark)],
  };
}
