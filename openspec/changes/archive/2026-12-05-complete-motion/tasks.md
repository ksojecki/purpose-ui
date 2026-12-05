# Tasks

## 1. Tokens and utilities

- [x] 1.1 Add `--motion-ease-exit`, `animate-pop-in` and `animate-toast-out` to `theme.css`. Test the token, the utilities and the reduced-motion rule.

## 2. Exits

- [x] 2.1 Move the Drawer slide to transitions on the dialog, panel and backdrop, with the RTL offset and the reduced-motion rule. Update the Drawer tests.
- [x] 2.2 Add `whenExitAnimationEnds` and the leaving state to ToastProvider. Test that a leaving toast stays, is inert and hidden, is removed when its animation ends, and does not count toward `max`.
- [x] 2.3 Give `ToastRegion` `z-[1100]`. Test the class.

## 3. Entries

- [x] 3.1 Add the 98% scale to `POPOVER_FADE` and `POPOVER_FADE_DESKTOP`.
- [x] 3.2 Add `animate-pop-in` to the Combobox panel, `animate-fade-in` to the Tabs panel, the BottomSheet body and ConfirmDeletePanel, `animate-slide-up` to ConsentBanner and `animate-scale-in` to the CopyButton result icons. Test each in `src/motion.spec.tsx` and the CopyButton spec.

## 4. Docs and delivery

- [x] 4.1 Rewrite the Motion section of the theming guide; update the Drawer, Toast and ToastProvider pages, README and the theming skill.
- [x] 4.2 Record the Drawer, toast and Dropdown motion in Chromium, light and dark, Default and Tactile, under `docs/screenshots/motion/`. Keyboard: Escape still closes the drawer and focus returns to the opener; the dismiss button of a leaving toast is not reachable with Tab. Screen reader: the leaving toast is `aria-hidden`, and the region still announces new toasts.
- [x] 4.3 Add a minor changeset. Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm pack` and `pnpm test:bins`.
