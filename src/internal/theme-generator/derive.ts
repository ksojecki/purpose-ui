import { contrastRatio, hexOf, mixOver, rgbAlpha } from './color';
import {
  BOUNDARY_THRESHOLD,
  FOCUS_RING_SHARE,
  TEXT_THRESHOLD,
  contrastReport,
  measurableColour,
  type ContrastPair,
} from './contrast';
import { DEFAULT_TINT, type RadiusValues, type Scheme, type ThemeConfig } from './config';
import { SCHEMES, SEED_ROLES, STATUS_ROLES, type ColorRole, type ThemeStyle } from './roles';
import { chartTokens } from './chartTokens';
import { inkTokens, shareTokens } from './inkTokens';
import { navbarTokens } from './navbarTokens';
import { contentFor, nearestPassing, seedOf, walk, type Seed } from './lightness';
import { tactileTokens } from './tactileTokens';
import type { ThemeTokens } from './tokens';

/** Dark fills start at `DARK_FILL_BASE + DARK_FILL_SLOPE × seed L`, so lighter seeds stay lighter in dark. */
const DARK_FILL_BASE = 0.62;
const DARK_FILL_SLOPE = 0.25;
const MAX_DARK_FILL_L = 0.85;
const NEUTRAL_DARK_FILL_L = 0.75;
const DARK_CHROMA_SHARE = 0.9;
/** Base-100 chroma at `tint: 100`; base-200, base-300 and paper scale from it. */
const MAX_SURFACE_C = 0.045;
const MAX_PAPER_C = 0.06;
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
  soft: Object.freeze({ selector: 0.5, field: 0.5, box: 0.75 }),
  round: Object.freeze({ selector: 1, field: 0.75, box: 1 }),
});

const BASE_L: Record<Scheme, { 100: number; 200: number; 300: number; content: number }> = {
  light: { 100: 0.99, 200: 0.955, 300: 0.89, content: 0.24 },
  dark: { 100: 0.24, 200: 0.205, 300: 0.31, content: 0.93 },
};

export type { ContrastPair };

export interface GeneratedTheme {
  name: string;
  style?: ThemeStyle;
  light: ThemeTokens;
  dark: ThemeTokens;
  report: ContrastPair[];
}

function rem(value: number) {
  return value === 0 ? '0rem' : `${value}rem`;
}

/** A role fill and its content colour; the content is re-chosen at every lightness so the pair stays readable. */
function darkStart(role: ColorRole, seed: Seed) {
  // Neutral's seed is dark on purpose (it tints light surfaces), so its dark fill keeps a fixed start.
  if (role === 'neutral') {
    return NEUTRAL_DARK_FILL_L;
  }
  return Math.min(MAX_DARK_FILL_L, DARK_FILL_BASE + DARK_FILL_SLOPE * seed.l);
}

function deriveRole(
  scheme: Scheme,
  role: ColorRole,
  seed: Seed,
  threshold: number,
  extra: (fill: string) => boolean = () => true,
) {
  const c = scheme === 'light' ? seed.c : seed.c * DARK_CHROMA_SHARE;
  const start = scheme === 'light' ? Math.min(seed.l, 0.62) : darkStart(role, seed);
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
  /** Base-100 chroma from `tint`; other surfaces scale from it. */
  surfaceC: number;
  base100: string;
  base200: string;
  base300: string;
  /** Lightness direction that moves away from the base colours. */
  towardsInk: 1 | -1;
}

function schemeContext(config: ThemeConfig, scheme: Scheme): SchemeContext {
  const neutral = seedOf(config.colors.neutral);
  const share = (config.tint ?? DEFAULT_TINT) / 100;
  // At tint 50 a neutral's own chroma is used as is; the cap keeps a vivid pinned neutral near today's surfaces.
  const surfaceC = Math.min(neutral.c * share * 2, MAX_SURFACE_C * share);
  const L = BASE_L[scheme];
  return {
    scheme,
    threshold: TEXT_THRESHOLD[config.contrast ?? 'AA'],
    neutral,
    surfaceC,
    base100: hexOf(L[100], surfaceC, neutral.h),
    base200: hexOf(L[200], surfaceC * 1.15, neutral.h),
    base300: hexOf(L[300], surfaceC * 1.3, neutral.h),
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
      role,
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

function surfaceTokens(config: ThemeConfig, ctx: SchemeContext, baseContent: string): ThemeTokens {
  const light = ctx.scheme === 'light';
  const { neutral } = ctx;
  const paperC = Math.min(ctx.surfaceC * 1.4, MAX_PAPER_C);
  return {
    'paper-dark': hexOf(light ? 0.915 : 0.35, paperC, neutral.h),
    'paper-border': hexOf(light ? 0.82 : 0.39, paperC, neutral.h),
    'ink-muted': neutralInk(ctx, 0.03, BASE_L[ctx.scheme][200], ctx.threshold, [
      ctx.base100,
      ctx.base200,
    ]),
    ...navbarTokens(config, ctx.scheme, neutral, ctx.threshold, {
      base100: ctx.base100,
      baseContent,
    }),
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
    'paper-shadow': `0 1px 2px ${s(0.06)}, 0 2px 8px -2px ${s(0.08)}`,
    'elevation-1': `0 1px 2px ${s(0.06)}`,
    'elevation-2': `0 1px 2px ${s(0.05)}, 0 4px 12px -2px ${s(0.1)}`,
    'elevation-3': `0 4px 8px -2px ${s(0.08)}, 0 16px 32px -8px ${s(0.18)}`,
    'surface-highlight': 'transparent',
  };
}

const DARK_SHADOW_TOKENS: ThemeTokens = {
  'paper-shadow': '0 1px 2px rgb(0 0 0 / 0.24), 0 2px 8px -2px rgb(0 0 0 / 0.3)',
  'elevation-1': '0 1px 2px rgb(0 0 0 / 0.24)',
  'elevation-2': '0 1px 2px rgb(0 0 0 / 0.2), 0 4px 12px -2px rgb(0 0 0 / 0.32)',
  'elevation-3': '0 4px 8px -2px rgb(0 0 0 / 0.3), 0 16px 32px -8px rgb(0 0 0 / 0.5)',
  'surface-highlight': 'transparent',
  'overlay-scrim': 'rgb(0 0 0 / 0.5)',
};

/** Heading and side nav marker tokens; left out for neutral, so components keep their own colours. */
function headingTokens(config: ThemeConfig): ThemeTokens {
  const source = config.headingColor ?? 'neutral';
  if (source === 'neutral') {
    return {};
  }
  const ink = `var(--color-${source}-ink)`;
  return { 'heading-ink': ink, 'nav-marker': ink };
}

function deriveScheme(config: ThemeConfig, scheme: Scheme): ThemeTokens {
  const ctx = schemeContext(config, scheme);
  const roles = roleTokens(config, ctx);
  const base = baseTokens(ctx);
  const derived: ThemeTokens = {
    ...roles,
    ...base,
    ...shapeTokens(config),
    ...surfaceTokens(config, ctx, base['color-base-content'] ?? ctx.base100),
    ...(scheme === 'light' ? lightShadowTokens(ctx) : DARK_SHADOW_TOKENS),
    ...inkTokens(roles, ctx),
    ...chartTokens(config.colors, scheme, ctx.threshold),
    ...headingTokens(config),
    ...(config.style === 'tactile' ? tactileTokens(ctx.scheme, ctx.neutral) : {}),
    ...shareTokens(scheme, {
      accent: roles['color-accent'] ?? ctx.base100,
      base100: ctx.base100,
      baseContent: base['color-base-content'] ?? '#000',
      threshold: ctx.threshold,
    }),
  };
  const overrides = config.overrides?.[scheme];
  return withPlainNavbar(config, withOverrides(derived, overrides, ctx), overrides);
}

/**
 * A plain navbar follows the final page colours, overrides included, unless its own tokens are
 * overridden. It copies the resolved colour, never an alias: a page override such as
 * `var(--navbar-bg)` would otherwise make the navbar token refer to itself.
 */
function withPlainNavbar(
  config: ThemeConfig,
  tokens: ThemeTokens,
  overrides: ThemeTokens | undefined,
): ThemeTokens {
  if ((config.navbar ?? 'plain') !== 'plain') {
    return tokens;
  }
  const bar = overrides?.['navbar-bg'] ?? measurableColour('color-base-100', tokens);
  const content = overrides?.['navbar-content'] ?? measurableColour('color-base-content', tokens);
  return {
    ...tokens,
    ...(bar === undefined ? {} : { 'navbar-bg': bar }),
    ...(content === undefined ? {} : { 'navbar-content': content }),
  };
}

/**
 * Applies the scheme's overrides. Unless the highlight share is overridden too, it is sized again
 * against the final accent, base-100 and base-content, so an overridden colour gets a share it reads on.
 */
function withOverrides(
  derived: ThemeTokens,
  overrides: ThemeTokens | undefined,
  ctx: SchemeContext,
): ThemeTokens {
  const merged = { ...derived, ...overrides };
  if (!overrides || overrides['highlight-share'] !== undefined) {
    return merged;
  }
  const accent = measurableColour('color-accent', merged);
  const base100 = measurableColour('color-base-100', merged);
  const baseContent = measurableColour('color-base-content', merged);
  if (!accent || !base100 || !baseContent) {
    return merged;
  }
  const { 'highlight-share': highlightShare } = shareTokens(ctx.scheme, {
    accent,
    base100,
    baseContent,
    threshold: ctx.threshold,
  });
  return { ...merged, 'highlight-share': highlightShare };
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
    ...(config.style === 'tactile' ? { style: config.style } : {}),
    light,
    dark,
    report: [...contrastReport(config, 'light', light), ...contrastReport(config, 'dark', dark)],
  };
}
