---
'@ksojecki/purpose-ui': patch
'@ksojecki/purpose-ui-docs': patch
---

Make `react-router` an optional peer dependency. Apps that import only `actions`, `data`, `feedback`, `forms`, `icons` and `typography` no longer need to install it; `layout`, `navigation` and `overlays` still do. README, Get started and the `purpose-ui` agent skill say when to install it.
