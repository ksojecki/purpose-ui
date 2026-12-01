---
'@ksojecki/purpose-ui': patch
---

`Menu`, `Breadcrumbs`, `FileInput`'s file list and `ThemeSettings`' swatch list set `role="list"`, so Safari keeps announcing them as lists after Tailwind and daisyUI hide the markers.
