---
'@ksojecki/purpose-ui': minor
---

Theme configs take `navbar: "strong" | "light"`. `strong` is the default and keeps the dark navbar. `light` gives a pale navbar with dark text, and in the dark scheme a navbar just above the page background. The generator has a Navbar control for it, and `theme-config.schema.json` lists the field.

`SegmentedControl` is now as tall as a `Button` of the same `size`, so it lines up with inputs and buttons in a toolbar. Every size gets shorter by 6 px.

Focused controls on the navbar are outlined in `--navbar-content` instead of the primary ring, so focus stays visible on a strong or light navbar. Menus opened from the navbar keep the primary ring.
