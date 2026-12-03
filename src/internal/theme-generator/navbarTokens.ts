import { contrastRatio, hexOf, mixOver } from './color';
import { DEFAULT_TINT, type ThemeConfig } from './config';
import { seedOf, walk, type Seed } from './lightness';
import type { NavbarStyle, Scheme } from './roles';

const NAVBAR_MIN_C = 0.03;
const NAVBAR_TINT_C = 0.04;
/** A grey neutral keeps a grey navbar: navbar chroma stays within this multiple of neutral's. */
const NAVBAR_NEUTRAL_SHARE = 3.5;

function navbarChroma(config: ThemeConfig, neutral: Seed) {
  const share = (config.tint ?? DEFAULT_TINT) / 100;
  return Math.min(NAVBAR_MIN_C + NAVBAR_TINT_C * share, neutral.c * NAVBAR_NEUTRAL_SHARE);
}

/** Chroma range for a navbar coloured by primary or secondary: muted seeds are lifted, vivid ones capped. */
const NAVBAR_ROLE_MIN_C = 0.09;
const NAVBAR_ROLE_MAX_C = 0.12;
/** Below this a seed counts as grey; its navbar stays grey instead of taking an arbitrary hue. */
const GREY_C = 0.02;

interface NavbarSeed {
  chroma: number;
  hue: number | undefined;
  /** The seed's own lightness, which a strong role navbar starts from. */
  l: number;
  /** True when primary or secondary colours the navbar. */
  fromRole: boolean;
}

/** Chroma and hue of the navbar: neutral's tint, or a deep shade of primary or secondary. */
function navbarSeed(config: ThemeConfig, neutral: Seed): NavbarSeed {
  const source = config.navbarColor ?? 'neutral';
  if (source === 'neutral') {
    return { chroma: navbarChroma(config, neutral), hue: neutral.h, l: neutral.l, fromRole: false };
  }
  const seed = seedOf(config.colors[source]);
  if (seed.c < GREY_C) {
    return { chroma: seed.c, hue: seed.h, l: seed.l, fromRole: true };
  }
  const chroma = Math.min(Math.max(seed.c, NAVBAR_ROLE_MIN_C), NAVBAR_ROLE_MAX_C);
  return { chroma, hue: seed.h, l: seed.l, fromRole: true };
}

/** Navbar lightness: background and content for each style and scheme. */
const NAVBAR_L: Record<NavbarStyle, Record<Scheme, { bg: number; content: number }>> = {
  strong: { light: { bg: 0.3, content: 0.97 }, dark: { bg: 0.17, content: 0.93 } },
  // Light sits between base-200 and base-100 in light mode, and just above base-100 in dark mode.
  light: { light: { bg: 0.97, content: 0.26 }, dark: { bg: 0.29, content: 0.93 } },
};
/** A pale neutral navbar takes half the chroma, so it reads as a tinted surface rather than a colour. */
const LIGHT_NAVBAR_C_SHARE = 0.5;
/**
 * A pale role navbar sits lower in light mode and keeps more chroma: near white, sRGB has too little
 * room for the tint to show.
 */
const LIGHT_ROLE_NAVBAR = { l: 0.92, share: 0.6 };

/** Share of navbar-content in the current link's pill, as `theme.css` mixes it (in sRGB). */
export const NAVBAR_ACTIVE_SHARE = 0.16;

/** Navbar text reaches `threshold` on the bar and on the current link's pill. */
function navbarTextReads(content: string, background: string, threshold: number) {
  const pill = mixOver(content, NAVBAR_ACTIVE_SHARE, background);
  return (
    contrastRatio(content, background) >= threshold && contrastRatio(content, pill) >= threshold
  );
}

/** Highest lightness a strong role navbar starts from, per scheme; dark mode keeps it deeper. */
const STRONG_ROLE_MAX_L: Record<Scheme, number> = { light: 0.55, dark: 0.42 };
const DARK_ROLE_STEP_DOWN = 0.12;

/** A strong role navbar near the seed's own lightness, darkened until its text meets the target. */
function strongRoleLightness(scheme: Scheme, seed: NavbarSeed, content: string, threshold: number) {
  const ownL = scheme === 'light' ? seed.l : seed.l - DARK_ROLE_STEP_DOWN;
  const start = Math.min(ownL, STRONG_ROLE_MAX_L[scheme]);
  return walk(start, -1, (l) =>
    navbarTextReads(content, hexOf(l, seed.chroma, seed.hue), threshold),
  );
}

function navbarBackground(
  style: NavbarStyle,
  scheme: Scheme,
  seed: NavbarSeed,
  content: string,
  threshold: number,
) {
  const { bg } = NAVBAR_L[style][scheme];
  if (style === 'strong') {
    const l = seed.fromRole ? strongRoleLightness(scheme, seed, content, threshold) : bg;
    return { l, c: seed.chroma };
  }
  if (seed.fromRole) {
    return {
      l: scheme === 'light' ? LIGHT_ROLE_NAVBAR.l : bg,
      c: seed.chroma * LIGHT_ROLE_NAVBAR.share,
    };
  }
  return { l: bg, c: seed.chroma * LIGHT_NAVBAR_C_SHARE };
}

/** Navbar background and text for one scheme. */
export function navbarTokens(
  config: ThemeConfig,
  scheme: Scheme,
  neutral: Seed,
  threshold: number,
) {
  const seed = navbarSeed(config, neutral);
  const style = config.navbar ?? 'strong';
  const contentL = NAVBAR_L[style][scheme].content;
  const content = hexOf(contentL, Math.min(seed.chroma, style === 'light' ? 0.02 : 0.01), seed.hue);
  const background = navbarBackground(style, scheme, seed, content, threshold);
  return {
    'navbar-bg': hexOf(background.l, background.c, seed.hue),
    'navbar-content': content,
  };
}
