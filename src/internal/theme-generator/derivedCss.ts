import { SEED_ROLES, STATUS_ROLES } from './roles';

/**
 * Custom properties that `theme.css` computes from palette tokens. Every theme scope redeclares them
 * (see `styleText.ts`), because a `var()` resolves where it is declared, not where it is used.
 */
export const DERIVED_DECLARATIONS: readonly string[] = [
  '--overlay-backdrop: var(--overlay-scrim, color-mix(in srgb, var(--color-base-content) 25%, transparent));',
  '--focus-ring-color: color-mix(in srgb, var(--color-primary) 70%, transparent);',
  ...[...SEED_ROLES, ...STATUS_ROLES].map(
    (role) =>
      `--color-${role}-soft: color-mix(in oklab, var(--color-${role}) var(--role-soft-share, 16%), var(--color-base-100));`,
  ),
  '--color-highlight: color-mix(in oklab, var(--color-accent) var(--highlight-share, 28%), var(--color-base-100));',
];
