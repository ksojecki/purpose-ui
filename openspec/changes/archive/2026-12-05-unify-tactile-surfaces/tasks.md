# Tasks

## 1. Guard and shared classes

- [x] 1.1 Add `src/depthTokens.spec.ts` that fails on raw Tailwind shadow scale classes in `src/**/*.tsx` (spec files excluded). It failed on the old tree for FloatingActionButton, ColorWheel, BottomSheet, Card, Footer, ConsentBanner and Drawer, and passes now.
- [x] 1.2 Add `.paper-panel` to the `.card` rule and the `paper-overlay` utility to `theme.css`. `pnpm test` keeps the generated Default CSS byte for byte.

## 2. Panels

- [x] 2.1 Move framed Section, framed PageHeader and bordered Disclosure to `.paper-panel`. `src/surfaces.spec.tsx` asserts the class and the shared `--paper-shadow` rule; the comparison screenshots show the same depth as Card in both styles.
- [x] 2.2 Remove `shadow` from `CARD_BASE_CLASS_NAME`; the Card spec is updated.
- [x] 2.3 Give Kbd `var(--choice-shadow, revert-layer)`. Checked on the comparison screen in both styles.

## 3. Floating surfaces

- [x] 3.1 Move Dropdown, NavMenu (mobile megamenu and desktop panel), Popover and ComboboxList to `paper-overlay`. The rendered Dropdown panel computes the same gradient and `--elevation-3` as before.
- [x] 3.2 Move Drawer, BottomSheet and ConsentBanner from `shadow-xl`/`shadow-lg` to `paper-overlay`. Their specs pass; no markup or focus handling changed.
- [x] 3.3 Give `.modal-box` the overlay highlight and the Toast alert `shadow-(--elevation-3)`. The Toast keeps its solid fill and its alert roles.
- [x] 3.4 Add `.floating-action` and use it in FloatingActionButton in place of `shadow-lg`. The rendered Default FAB computes `--elevation-3`; the rule skips `:active` and pressed states.

## 4. Selected and current states

- [x] 4.1 Recess the active `Menu` row, which also covers NavMenu links, through `--recessed-shadow`. The rendered active row computes the recess in Tactile and Default reverts to daisyUI.
- [x] 4.2 Raise the selected Calendar day with `--choice-shadow`.
- [x] 4.3 Add `paper-navbar`, `--navbar-bg`, `--navbar-content` and `--navbar-border` to the brand Navbar. The Navbar spec is updated.
- [x] 4.4 Replace Footer's `shadow-inner` with a hairline top border.

## 5. Controls and tokens

- [x] 5.1 Add the recessed track to Range and Progress. The thumb keeps daisyUI's look (see design). In Chromium the fill still shows and ArrowRight moves the value.
- [x] 5.2 Change light `recessed-shadow` in `tactileTokens.ts`, update `tactileTokens.spec.ts` and regenerate `docs/src/tactile-palettes.css`. Dark values and Default output do not change.

## 6. Docs and delivery

- [x] 6.1 Add a framed Section with a Menu, Progress, Range, Kbd and a FloatingActionButton to the Tactile comparison. Update the theming guide with the depth and state rules, and the pages of Section, PageHeader, Disclosure, Menu, Kbd, Range, Progress, Calendar, Popover, Drawer, BottomSheet, Toast and FloatingActionButton. `pnpm docs:test` passes.
- [x] 6.2 Capture the comparison in light and dark under `docs/screenshots/tactile-unify/`.
- [x] 6.3 Keyboard and screen reader check: no markup, role or focus code changed; Range keeps arrow-key control and the Menu row keeps `aria-current`.
- [x] 6.4 Add a minor changeset that lists the Default visual changes. Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`.

## Workflow follow-up

- Embed the screenshots in the PR and archive this change in the same PR.
