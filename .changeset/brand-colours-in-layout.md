---
'@ksojecki/purpose-ui': minor
---

Generated themes can show primary and secondary in more of the layout.

- `navbarColor`: `neutral` (the default), `primary` or `secondary`.
  - A strong navbar takes that colour near its own lightness, darkened only as far as the navbar text needs. A light navbar takes a pale tint.
  - Muted seeds are lifted to a visible chroma.
- `headingColor`: `neutral` (the default), `primary` or `secondary`. It sets the new `--heading-ink` and `--nav-marker` tokens, which colour `Section` titles, `PageHeader` eyebrows, `SideNavSection` titles and the current `SideNavLink` marker.
  - Palettes that leave these tokens out, including the built-in ones, look as before.
- The theme generator has "Navbar colour" and "Heading colour" controls.
