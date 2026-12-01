---
'@ksojecki/purpose-ui': patch
---

`purpose-ui-theme build` refuses an output path that resolves to the config through a symlink, and the contrast check follows `var(--token, fallback)` aliases to the token when the theme defines it.
