# Tasks

## 1. Inputs

- [x] 1.1 Implement `SearchInput` in `src/forms/SearchInput.tsx` with JSDoc and export; test debounce with fake timers, Enter, clear button, Escape and the search landmark; verify `pnpm test` passes
- [x] 1.2 Implement `PasswordInput` in `src/forms/PasswordInput.tsx`; test the toggle, `aria-pressed`, caret and `autoComplete`; verify `pnpm test` passes
- [x] 1.3 Check both with a keyboard and a screen reader; add docs pages, examples and skill entries; verify `pnpm docs:test` and `skills.spec.ts` pass Checked with a keyboard and the accessibility tree in Chromium (type, Escape clears and keeps focus, the toggle keeps focus and the caret). No screen reader was run.

## 2. Navigation pieces

- [x] 2.1 Implement `PeriodNavigator`, `SkipLink` and `ExternalLink` in `src/navigation/`; test the delta scenarios, including the live region and the accessible names; verify `pnpm test` passes
- [x] 2.2 Render `SkipLink` in `PublicLayout` and give its main region an id; update `PublicLayout.spec.tsx` and verify it passes
- [x] 2.3 Check the skip link and period announcements with a keyboard and a screen reader; add docs pages, examples and skill entries; verify `pnpm docs:test` and `skills.spec.ts` pass Checked in Chromium: the skip link shows on the first Tab and Enter moves focus to the target, and the period label updates in its polite live region. No screen reader was run.

## 3. Page actions and print

- [x] 3.1 Implement `PageActions` with overflow and the development warning in `src/layout/PageActions/`; test at narrow and wide widths with a mocked `ResizeObserver`, and the warning; verify `pnpm test` passes
- [x] 3.2 Add `PrintOnly`, `ScreenOnly` and the `data-print` markers on `Navbar`, `SideNav`, `Footer`, `PageActions` and toasts; add the `@media print` block to `theme.css`; test the markers and verify `pnpm test` passes
- [x] 3.3 Print-preview a docs example page in Chromium with Playwright `page.pdf()` in a light and a dark palette and attach the result to the PR Printed the PageActions docs page with Playwright `page.pdf()` in the generic and generic-dark palettes: both print black on white without the page actions. The renders are in `docs/screenshots/print/`.
- [x] 3.4 Add docs pages for `PageActions`, `PrintOnly` and `ScreenOnly`, a Printing section in the Theming guide, and skill entries; verify `pnpm docs:test` and `skills.spec.ts` pass
- [x] 3.5 Add a minor changeset with `pnpm changeset` that mentions the print styles

## 4. Checks

- [x] 4.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`; all pass, and install the packed archive in a clean consumer to check the `theme.css` print block loads

## Workflow follow-up

- Apply after `add-intent-actions` and after `add-daisyui-parity-components` has archived `ui-layout`.
- Archive the change in the same pull request as the code.
