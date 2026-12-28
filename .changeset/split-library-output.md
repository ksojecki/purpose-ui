---
'@ksojecki/purpose-ui': patch
---

Importing one component no longer bundles the full Tabler icon set or, unless you use `ColorWheel` or the theme code, culori. `Button` now adds about 8 kB of `react-icons` before minification, down from 4.6 MB, and `Input` no longer adds 84 kB of culori. You do not need to change any imports.
