# Proposal

## Why

Tactile covers Button, the form fields, Card, DataTable, Dropdown, ModalWindow and the plain, light and strong navbar. Other components still draw depth their own way, so a Tactile screen mixes three panel shadows, overlays with and without the top highlight, and two treatments for the same selected state. A framed Section next to a Card looks flat, the brand navbar has none of the Tactile depth, and the floating action button has no lift in either style, because the unlayered `.btn` shadow in `theme.css` overrides its `shadow-lg`.

## What Changes

- One rule for selected and current states. A thumb on a track (Switch knob, checked Radio dot, selected SegmentedControl option, selected Calendar day) is raised. The current item shown as a pill in navigation (Navbar link, `Menu` active row, NavMenu current link, ToggleButton and IconButton pressed) is recessed. Position markers (Tabs underline, SideNav gutter marker) stay flat.
- Framed panels use one depth. Framed Section, framed PageHeader and bordered Disclosure take the same panel depth as Card and DataTable, including the dark rim.
- Floating surfaces use one depth. Popover, Combobox list, ModalWindow, Drawer, BottomSheet, ConsentBanner and Toast take the same overlay treatment as Dropdown: hairline, top highlight and the highest elevation. Hard-coded Tailwind shadows (`shadow-lg`, `shadow-xl`, `shadow-inner`) go from `src/`.
- FloatingActionButton gets a working lift in both styles.
- The brand navbar takes the navbar shadow and the recessed current link in Tactile.
- Range and Progress get a recessed track in Tactile. Kbd becomes a small raised cap in Tactile.
- Footer drops `shadow-inner` for a hairline top edge.
- Light Tactile `recessed-shadow` gets deeper, so unchecked Checkbox and Radio read as recessed like Input.
- A test fails when a component in `src/` uses a raw Tailwind shadow scale class instead of a theme token.

Public API: no props, exports or theme config fields change, and no theme token is added. Generated Default CSS stays byte for byte the same. Light Tactile `recessed-shadow` changes value.

Default changes visibly in a few places, all toward the shared tokens: framed Section, framed PageHeader and bordered Disclosure take the Card shadow (`--paper-shadow` in place of `--elevation-1`), FloatingActionButton gains the lift it was meant to have, Drawer, BottomSheet and ConsentBanner move from Tailwind shadows to `--elevation-3`, Toast gains `--elevation-3`, the ColorWheel handle moves from `shadow` to `--elevation-2`, the brand navbar's lower edge and the bordered Disclosure gain `base-100` from the panel class, and Footer swaps its inner shadow for a hairline.

Release: **minor**, since component appearance changes in both styles.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-themes`: the Tactile depth requirement covers navigation states, all framed panels, all floating surfaces, Range, Progress and Kbd, and a new requirement makes components draw depth from theme tokens.

## Impact

- `theme.css`: shared panel and overlay classes, selected and current state rules, Range, Progress and Kbd rules, FAB rule.
- `src/internal/theme-generator/tactileTokens.ts`: light `recessed-shadow`.
- `src/layout/` Section, PageHeader, Disclosure, Card, Footer, Navbar, BottomSheet; `src/overlays/` Popover, Drawer, ConsentBanner; `src/forms/Combobox/ComboboxList.tsx`; `src/navigation/` Dropdown, NavMenu, Menu; `src/feedback/Toast.tsx`; `src/actions/FloatingActionButton.tsx`; `src/forms/ColorWheel/ColorWheel.tsx`.
- Docs: the Tactile comparison in the theme generator, the theming guide and the pages of the changed components.
- Consumers (web-projects apps, sojecki.pl) need no code changes.
