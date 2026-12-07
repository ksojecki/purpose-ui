## 1. Model

- [ ] 1.1 Add the tier list, labels and one-line definitions to `docs/src/app/content/groups.ts`, and `tier` to `ComponentFrontmatter` and `ComponentPage` in `manifest.ts`; throw a named error for a missing or unknown tier.
- [ ] 1.2 Add `tier` to every `docs/src/content/components/*.mdx` page using the assignment in design.md.

## 2. Navigation and pages

- [ ] 2.1 In `DocsNav.tsx` group pages by tier for groups without subgroups, skipping empty tiers and single-tier groups; keep Forms subgroups.
- [ ] 2.2 Show the tier label and definition under the title in `ComponentView.tsx`.
- [ ] 2.3 Group each subpath by tier in `ComponentsIndexView.tsx`.
- [ ] 2.4 Write the three definitions in `docs/AGENTS.md` and the Components guide.

## 3. Tests

- [ ] 3.1 Add `tiers.spec.ts` next to `coverage.spec.ts`: every page has a valid tier; a primitive's main component imports no library component; a composite or pattern imports at least one.
- [ ] 3.2 Add tests for the sidebar grouping (two tiers, single tier, Forms subgroups) and the page label.
- [ ] 3.3 Check keyboard order and screen reader names of the new sidebar headings and the label.

## 4. Verify

- [ ] 4.1 Add screenshots of the sidebar and a page label, light and dark and at 375px, under `docs/screenshots/component-tiers/`.
- [ ] 4.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm docs:test` and `pnpm pack`.
- [ ] 4.3 Archive the change in the same pull request.
