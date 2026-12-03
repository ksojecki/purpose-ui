import { hexOf } from './color';
import { DEFAULT_TINT, type ThemeConfig } from './config';
import { seedOf, type Seed } from './lightness';
import type { NavbarStyle, Scheme } from './roles';

const NAVBAR_MIN_C = 0.03;
const NAVBAR_TINT_C = 0.04;
/** A grey neutral keeps a grey navbar: navbar chroma stays within this multiple of neutral's. */
const NAVBAR_NEUTRAL_SHARE = 3.5;

function navbarChroma(config: ThemeConfig, neutral: Seed) {
  const share = (config.tint ?? DEFAULT_TINT) / 100;
  return Math.min(NAVBAR_MIN_C + NAVBAR_TINT_C * share, neutral.c * NAVBAR_NEUTRAL_SHARE);
}

/** Chroma cap for a navbar coloured by primary or secondary; above it the deep shade turns garish. */
const NAVBAR_ROLE_MAX_C = 0.12;

/** Chroma and hue of the navbar: neutral's tint, or a deep shade of primary or secondary. */
function navbarSeed(config: ThemeConfig, neutral: Seed) {
  const source = config.navbarColor ?? 'neutral';
  if (source === 'neutral') {
    return { chroma: navbarChroma(config, neutral), hue: neutral.h };
  }
  const seed = seedOf(config.colors[source]);
  return { chroma: Math.min(seed.c, NAVBAR_ROLE_MAX_C), hue: seed.h };
}

/** Navbar lightness: background and content for each style and scheme. */
const NAVBAR_L: Record<NavbarStyle, Record<Scheme, { bg: number; content: number }>> = {
  strong: { light: { bg: 0.3, content: 0.97 }, dark: { bg: 0.17, content: 0.93 } },
  // Light sits between base-200 and base-100 in light mode, and just above base-100 in dark mode.
  light: { light: { bg: 0.97, content: 0.26 }, dark: { bg: 0.29, content: 0.93 } },
};
/** A pale navbar takes half the chroma, so it reads as a tinted surface rather than a colour. */
const LIGHT_NAVBAR_C_SHARE = 0.5;

/** Navbar background and text for one scheme. */
export function navbarTokens(config: ThemeConfig, scheme: Scheme, neutral: Seed) {
  const { chroma, hue } = navbarSeed(config, neutral);
  const style = config.navbar ?? 'strong';
  const { bg, content } = NAVBAR_L[style][scheme];
  const bgC = style === 'light' ? chroma * LIGHT_NAVBAR_C_SHARE : chroma;
  return {
    'navbar-bg': hexOf(bg, bgC, hue),
    'navbar-content': hexOf(content, Math.min(chroma, style === 'light' ? 0.02 : 0.01), hue),
  };
}
