## Why

Review of the brand-colour work found gaps:

- The contrast report skipped the navbar's current-link pill, so a strong grey-seed navbar could pass on the bare bar but fail on the pill.
- Overridden heading and marker tokens were never measured.
- Live mode ended whenever a tab's palette didn't match the stored snapshot, so a second generator tab erased the restore point. Palette switches on other pages didn't end it at all.

## What Changes

- The navbar search and the contrast report include `navbar-content` on the current-link pill: 16% navbar-content over navbar-bg, mixed in sRGB as `theme.css` paints it.
- When a theme sets `--heading-ink` or `--nav-marker`, the report measures heading ink on base-100 and base-200 (text) and the marker on base-100 (3:1).
- Live mode ends when a palette other than Custom is picked from the Theme menu on any page, and no longer when a tab's palette merely differs.

## Impact

- `src/internal/theme-generator/navbarTokens.ts`, `contrast.ts`; docs `theme/liveTheme.ts` (moved), `ThemeMenu.tsx`, `ExportMenu.tsx`; tests.
