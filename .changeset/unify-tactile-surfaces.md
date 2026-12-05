---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': patch
---

Tactile now draws depth the same way across components. Framed Section, framed PageHeader and bordered Disclosure share the Card panel depth. Popover, the Combobox list, ModalWindow, Drawer, BottomSheet, ConsentBanner and Toast share the Dropdown overlay depth. The active Menu row is recessed like the current navbar link, the selected Calendar day is raised like the Switch thumb, Range and Progress tracks are recessed, Kbd is a small raised cap, and the brand Navbar takes the navbar depth. Light Tactile fields and unchecked choice controls have a slightly deeper recess.

Default changes in a few places, all toward the shared theme tokens:

- Framed Section, framed PageHeader and bordered Disclosure use the Card shadow (`--paper-shadow`) in place of `--elevation-1`.
- FloatingActionButton casts `--elevation-3`. Its `shadow-lg` never applied before.
- Drawer, BottomSheet and ConsentBanner use `--elevation-3` in place of Tailwind's `shadow-xl` and `shadow-lg`, and Toast gains `--elevation-3`.
- The ColorWheel handle uses `--elevation-2` in place of `shadow`.
- Footer has a hairline top border in place of an inner shadow.

No props, exports, theme tokens or theme config fields change.
