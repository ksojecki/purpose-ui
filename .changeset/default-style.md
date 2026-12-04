---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': minor
---

Replace the paper style with a new default style. Every component looks different after the upgrade:

- The page background is `base-100`. Cards, framed sections, popovers, menus and table rows are separated by a new `--hairline` token instead of a grey canvas.
- Inter replaces Karla. The `--font-karla` property is gone; use `--font-sans`.
- Buttons have medium weight. Solid buttons get a faint highlight and shadow. Resting soft buttons have no border. Default-tone buttons have a hairline edge, and a pressed one keeps the 3:1 control border.
- Corners are larger (the `soft` radius preset is now 0.5rem for fields and 0.75rem for boxes). Badges are pills. Menu items have a small gap between them, and vertical menus fill their panel.
- The navbar has no texture and a hairline below. A new `plain` navbar style takes the page colours. It is the default for generated themes and the `generic` palette; `light` and `strong` stay available, and `budget`, `traffic` and `roadsign` keep strong bars. Pass `navbar: "strong"` to keep a dark bar in a generated theme. `ThemeSettings` shows a navbar choice when `labels.navbar` and `labels.navbars` are set.
- Generated and built-in palettes use softer shadows, and `--surface-highlight` is `transparent`.

`Alert` now shows a purpose icon and is soft by default. Pass `emphasis="high"` for a solid alert, `icon` to replace the icon, or `icon={false}` to remove it. `variant` is deprecated: `solid` is `high` and `soft` is `normal`. `Toast` and the error alerts of `FormActions` and `ConfirmDeletePanel` stay solid. An app that relied on the solid default for an inline alert passes `emphasis="high"`.
