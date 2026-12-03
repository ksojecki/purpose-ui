# Tasks

## 1. Group set-up

- [ ] 1.1 Branch from `main` (AGENTS.md) and add a `src/layout/index.ts` export check; verify `pnpm typecheck` passes with no new components yet
- [ ] 1.2 Add a `ui-layout` entry to the docs navigation if the docs list groups, and verify `pnpm build` then `pnpm docs:test` still pass

## 2. Status

- [x] 2.1 Implement `Status` in `src/feedback/Status.tsx` (`purpose` and `size`; `label` makes it an image, otherwise hidden), with JSDoc on the component and every prop, and export it from `src/feedback/index.ts`; verify `pnpm typecheck` passes
- [x] 2.2 Add `src/feedback/Status.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `Status` in the delta spec; verify `pnpm test` passes
- [x] 2.3 Add `docs/src/content/components/status.mdx` and `docs/src/examples/status/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [x] 2.4 Add `Status` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 3. Indicator

- [ ] 3.1 Implement `Indicator` in `src/layout/Indicator.tsx` (`placement`, `label`, `hidden`), with JSDoc on the component and every prop, and export it from `src/layout/index.ts`; verify `pnpm typecheck` passes
- [ ] 3.2 Add `src/layout/Indicator.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `Indicator` in the delta spec; verify `pnpm test` passes
- [ ] 3.3 Add `docs/src/content/components/indicator.mdx` and `docs/src/examples/indicator/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 3.4 Add `Indicator` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 4. FloatingActionButton

- [ ] 4.1 Implement `FloatingActionButton` in `src/actions/FloatingActionButton.tsx` (`icon`, required `label`, `purpose`, `placement`), with JSDoc on the component and every prop, and export it from `src/actions/index.ts`; verify `pnpm typecheck` passes
- [ ] 4.2 Add `src/actions/FloatingActionButton.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `FloatingActionButton` in the delta spec; verify `pnpm test` passes
- [ ] 4.3 Add `docs/src/content/components/floating-action-button.mdx` and `docs/src/examples/floating-action-button/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 4.4 Add `FloatingActionButton` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 5. Timeline

- [ ] 5.1 Implement `Timeline` in `src/data/Timeline.tsx` (vertical and horizontal, item `purpose`, `<time>` output), with JSDoc on the component and every prop, and export it from `src/data/index.ts`; verify `pnpm typecheck` passes
- [ ] 5.2 Add `src/data/Timeline.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `Timeline` in the delta spec; verify `pnpm test` passes
- [ ] 5.3 Add `docs/src/content/components/timeline.mdx` and `docs/src/examples/timeline/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 5.4 Add `Timeline` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 6. Rating

- [ ] 6.1 Implement `Rating` in `src/forms/Rating.tsx` (radio group, arrow keys, `readOnly` image), with JSDoc on the component and every prop, and export it from `src/forms/index.ts`; verify `pnpm typecheck` passes
- [ ] 6.2 Add `src/forms/Rating.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `Rating` in the delta spec; verify `pnpm test` passes
- [ ] 6.3 Add `docs/src/content/components/rating.mdx` and `docs/src/examples/rating/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 6.4 Add `Rating` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 7. FilterGroup

- [ ] 7.1 Implement `FilterGroup` in `src/forms/FilterGroup.tsx` (optional selection with reset control), with JSDoc on the component and every prop, and export it from `src/forms/index.ts`; verify `pnpm typecheck` passes
- [ ] 7.2 Add `src/forms/FilterGroup.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `FilterGroup` in the delta spec; verify `pnpm test` passes
- [ ] 7.3 Add `docs/src/content/components/filter-group.mdx` and `docs/src/examples/filter-group/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 7.4 Add `FilterGroup` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 8. Dock

- [ ] 8.1 Implement `Dock` in `src/navigation/Dock.tsx` (`<nav>` landmark, `aria-current`, 44px targets), with JSDoc on the component and every prop, and export it from `src/navigation/index.ts`; verify `pnpm typecheck` passes
- [ ] 8.2 Add `src/navigation/Dock.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `Dock` in the delta spec; verify `pnpm test` passes
- [ ] 8.3 Add `docs/src/content/components/dock.mdx` and `docs/src/examples/dock/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 8.4 Add `Dock` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 9. Drawer

- [ ] 9.1 Implement `Drawer` in `src/overlays/Drawer.tsx` (built on `NativeDialog`, `side`, focus trap and return), with JSDoc on the component and every prop, and export it from `src/overlays/index.ts`; verify `pnpm typecheck` passes
- [ ] 9.2 Add `src/overlays/Drawer.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `Drawer` in the delta spec; verify `pnpm test` passes
- [ ] 9.3 Add `docs/src/content/components/drawer.mdx` and `docs/src/examples/drawer/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 9.4 Add `Drawer` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 10. Carousel

- [ ] 10.1 Implement `Carousel` in `src/layout/Carousel.tsx` (scroll-snap region, previous and next, reduced motion), with JSDoc on the component and every prop, and export it from `src/layout/index.ts`; verify `pnpm typecheck` passes
- [ ] 10.2 Add `src/layout/Carousel.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `Carousel` in the delta spec; verify `pnpm test` passes
- [ ] 10.3 Add `docs/src/content/components/carousel.mdx` and `docs/src/examples/carousel/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 10.4 Add `Carousel` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 11. Hero

- [ ] 11.1 Implement `Hero` in `src/layout/Hero.tsx` (`title`, `media`, `appearance="plain"` default), with JSDoc on the component and every prop, and export it from `src/layout/index.ts`; verify `pnpm typecheck` passes
- [ ] 11.2 Add `src/layout/Hero.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `Hero` in the delta spec; verify `pnpm test` passes
- [ ] 11.3 Add `docs/src/content/components/hero.mdx` and `docs/src/examples/hero/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 11.4 Add `Hero` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 12. Calendar

- [ ] 12.1 Implement `Calendar` in `src/forms/Calendar.tsx` (month grid, roving tabindex, full key map), with JSDoc on the component and every prop, and export it from `src/forms/index.ts`; verify `pnpm typecheck` passes
- [ ] 12.2 Add `src/forms/Calendar.spec.tsx` covering role and accessible name, keyboard use, each `purpose` where it has one, and every scenario for `Calendar` in the delta spec; verify `pnpm test` passes
- [ ] 12.3 Add `docs/src/content/components/calendar.mdx` and `docs/src/examples/calendar/`, check each example in light and dark in every palette, and verify `pnpm build` then `pnpm docs:test` pass
- [ ] 12.4 Add `Calendar` under its group heading in `skills/purpose-ui/SKILL.md`; verify `docs/src/app/skills.spec.ts` passes

## 13. Fieldset coverage

- [ ] 13.1 Document `Field` without `controlId` as the fieldset and legend pattern in `docs/src/content/components/field.mdx`, with a grouped-radios example; verify `pnpm docs:test` passes
- [ ] 13.2 Add a `Field` spec asserting the group is named by its legend; verify `pnpm test` passes

## 14. Integration

- [ ] 14.1 Add a changeset (`pnpm changeset`, `minor`) listing the new components; verify `.changeset/*.md` names `@ksojecki/purpose-ui`
- [ ] 14.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack`, `pnpm test:bins` and `pnpm docs:test`; verify all exit 0
- [ ] 14.3 Install the packed archive in a clean consumer and import each new component and its CSS; verify the consumer builds
- [ ] 14.4 Run the `component-api-review` and `docs-site-audit` skills; verify no new overlap, overflow or contrast findings

## Workflow follow-up

- Archive the change in the same pull request with `/openspec-archive-change`.
- Ship one commit per component so review can go group by group.
