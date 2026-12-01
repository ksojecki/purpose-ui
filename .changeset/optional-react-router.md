---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': minor
---

Make `react-router` an optional peer dependency. Apps that import only `actions`, `data`, `feedback`, `forms`, `icons` and `typography` no longer need to install it; `layout`, `navigation` and `overlays` still do. README, Get started and the `purpose-ui` agent skill say when to install it.

Upgrade note: npm and pnpm no longer install `react-router` automatically. If your app imports from `layout`, `navigation` or `overlays` and does not list `react-router` in its own `package.json`, add it (`pnpm add react-router`) before upgrading.
