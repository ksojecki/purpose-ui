import { hexOf, rgbAlpha } from './color';
import type { Seed } from './lightness';
import type { Scheme } from './roles';
import type { ThemeTokens } from './tokens';

type Ink = (alpha: number) => string;

const LIP = 'inset 0 1px 0 var(--surface-highlight)';
/** A faint light edge that separates dark panels from a near-black page, where a black shadow does not show. */
const DARK_RIM = '0 0 0 1px rgb(255 255 255 / 0.05)';

function paperShadow(scheme: Scheme, ink: Ink) {
  if (scheme === 'light') {
    return `${LIP}, inset 0 -1px 0 ${ink(0.1)}, 0 2px 4px ${ink(0.12)}`;
  }
  return `${LIP}, inset 0 -1px 0 ${ink(0.1)}, 0 2px 4px ${ink(0.4)}, ${DARK_RIM}`;
}

function recessedShadow(scheme: Scheme, ink: Ink) {
  if (scheme === 'light') {
    // Deep enough that small choice controls read as recessed next to the fields.
    return `inset 0 1px 2px ${ink(0.22)}, inset 0 -1px 0 var(--surface-highlight)`;
  }
  // A black inner shadow needs more spread and opacity to show on a near-black surface.
  return `inset 0 2px 4px ${ink(0.62)}, inset 0 -1px 0 var(--surface-highlight)`;
}

export function tactileTokens(scheme: Scheme, neutral: Seed): ThemeTokens {
  const light = scheme === 'light';
  const shadow = light ? hexOf(0.21, Math.min(neutral.c, 0.04), neutral.h) : '#000000';
  const ink: Ink = (alpha) => rgbAlpha(shadow, alpha);
  const [thumbHighlight, borderHighlight] = light ? [0.13, 0.39] : [0.07, 0.25];
  const bottom = ink(0.16);
  return {
    'surface-highlight': light ? 'rgb(255 255 255 / 0.36)' : 'rgb(255 255 255 / 0.12)',
    'paper-shadow': paperShadow(scheme, ink),
    'elevation-1': `0 2px 3px ${ink(light ? 0.16 : 0.44)}`,
    'elevation-2': `0 4px 10px ${ink(light ? 0.19 : 0.52)}`,
    'elevation-3': `0 8px 22px -3px ${ink(light ? 0.29 : 0.68)}`,
    'action-gradient': `linear-gradient(rgb(255 255 255 / ${thumbHighlight}), transparent 34%, transparent 66%, ${bottom})`,
    'action-border-gradient': `linear-gradient(rgb(255 255 255 / ${borderHighlight}), transparent 48% 52%, ${ink(0.45)})`,
    'action-border-color': 'transparent',
    'action-shadow': `${LIP}, var(--elevation-1)`,
    'action-hover-shadow': `${LIP}, var(--elevation-2)`,
    'action-pressed-shadow': `inset 0 1px 2px ${ink(light ? 0.24 : 0.45)}`,
    'action-press-motion': 'none',
    'choice-shadow': `${LIP}, 0 1px 2px ${ink(0.26)}`,
    'recessed-shadow': recessedShadow(scheme, ink),
    // Reads `--paper-shadow`, so dark panels take the rim from there.
    'panel-shadow': 'inset 0 0 0 1px var(--hairline), var(--paper-shadow)',
    'navbar-shadow': `${LIP}, var(--elevation-1)`,
    // Switches Range from daisyUI's thumb-height fill to a knob on a groove (see theme.css).
    'range-knob': '1',
    // Turns the Switch knob, the selected SegmentedControl option and the Range knob into light caps.
    'choice-cap': '1',
  };
}
