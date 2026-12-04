import { hexOf, rgbAlpha } from './color';
import type { Seed } from './lightness';
import type { Scheme } from './roles';
import type { ThemeTokens } from './tokens';

export function tactileTokens(scheme: Scheme, neutral: Seed): ThemeTokens {
  const light = scheme === 'light';
  const shadow = light ? hexOf(0.21, Math.min(neutral.c, 0.04), neutral.h) : '#000000';
  const ink = (alpha: number) => rgbAlpha(shadow, alpha);
  const top = light ? 'rgb(255 255 255 / 0.13)' : 'rgb(255 255 255 / 0.07)';
  const bottom = ink(0.16);
  const lip = 'inset 0 1px 0 var(--surface-highlight)';
  return {
    'surface-highlight': light ? 'rgb(255 255 255 / 0.36)' : 'rgb(255 255 255 / 0.12)',
    'paper-shadow': `${lip}, inset 0 -1px 0 ${ink(0.1)}, 0 2px 4px ${ink(light ? 0.12 : 0.4)}`,
    'elevation-1': `0 2px 3px ${ink(light ? 0.16 : 0.44)}`,
    'elevation-2': `0 4px 10px ${ink(light ? 0.19 : 0.52)}`,
    'elevation-3': `0 8px 22px -3px ${ink(light ? 0.29 : 0.68)}`,
    'action-gradient': `linear-gradient(${top}, transparent 34%, transparent 66%, ${bottom})`,
    'action-shadow': `${lip}, inset 0 0 0 1px ${ink(0.28)}, var(--elevation-1)`,
    'action-pressed-shadow': `inset 0 1px 2px ${ink(light ? 0.24 : 0.45)}`,
    'action-press-motion': 'none',
    'choice-shadow': `${lip}, 0 1px 2px ${ink(0.26)}`,
    'recessed-shadow': `inset 0 1px 3px ${ink(light ? 0.15 : 0.48)}, inset 0 -1px 0 var(--surface-highlight)`,
    'panel-shadow': 'inset 0 0 0 1px var(--hairline), var(--paper-shadow)',
    'navbar-shadow': `${lip}, var(--elevation-1)`,
  };
}
