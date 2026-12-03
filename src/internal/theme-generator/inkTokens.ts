import { contrastRatio, hexOf, mixOklab, oklchOf } from './color';
import type { Scheme } from './config';
import { walk } from './lightness';
import { SEED_ROLES, STATUS_ROLES } from './roles';
import type { ThemeTokens } from './tokens';

/** Share of a role in `--color-<role>-soft` and of accent in `--color-highlight` (see `theme.css`). */
export const ROLE_SOFT_SHARE: Record<Scheme, number> = { light: 0.16, dark: 0.22 };
export const HIGHLIGHT_SHARE: Record<Scheme, number> = { light: 0.28, dark: 0.34 };
export interface InkContext {
  scheme: Scheme;
  threshold: number;
  base100: string;
  base200: string;
  /** Lightness direction that moves away from the base colours. */
  towardsInk: 1 | -1;
}

/**
 * Role-coloured text: the fill's hue and chroma, moved away from the page until it reaches the
 * target on base-100, base-200 and the role's soft mix.
 */
export function inkTokens(roles: ThemeTokens, ctx: InkContext): ThemeTokens {
  const tokens: ThemeTokens = {};
  for (const role of [...SEED_ROLES, ...STATUS_ROLES]) {
    const fill = roles[`color-${role}`] ?? ctx.base100;
    const { l, c, h } = oklchOf(fill);
    const soft = mixOklab(fill, ROLE_SOFT_SHARE[ctx.scheme], ctx.base100);
    const backgrounds = [ctx.base100, ctx.base200, soft];
    const reads = (candidate: number) =>
      backgrounds.every(
        (background) => contrastRatio(hexOf(candidate, c, h), background) >= ctx.threshold,
      );
    tokens[`color-${role}-ink`] = hexOf(walk(l, ctx.towardsInk, reads), c, h);
  }
  return tokens;
}

export function shareTokens(scheme: Scheme): ThemeTokens {
  return {
    'role-soft-share': `${Math.round(ROLE_SOFT_SHARE[scheme] * 100)}%`,
    'highlight-share': `${Math.round(HIGHLIGHT_SHARE[scheme] * 100)}%`,
  };
}
