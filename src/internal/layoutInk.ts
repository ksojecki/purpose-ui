// Literal class names so Tailwind's scanner picks them up. Each reads a theme token that generated
// themes set from `headingColor`, and falls back to the element's own colour when the theme leaves it out.

/** Section titles: inherit the text colour unless the theme sets `--heading-ink`. */
export const HEADING_INK_TEXT = 'text-[var(--heading-ink,currentColor)]';

/** Page header eyebrows: half-strength base content unless the theme sets `--heading-ink`. */
export const EYEBROW_INK_TEXT =
  'text-[var(--heading-ink,color-mix(in_oklab,var(--color-base-content)_50%,transparent))]';

/** Side nav section titles: 70% base content unless the theme sets `--heading-ink`. */
export const NAV_TITLE_INK_TEXT =
  'text-[var(--heading-ink,color-mix(in_oklab,var(--color-base-content)_70%,transparent))]';

/** The current side nav link's rail marker: primary unless the theme sets `--nav-marker`. */
export const NAV_MARKER_BORDER = 'border-[color:var(--nav-marker,var(--color-primary))]';
