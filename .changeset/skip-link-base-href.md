---
'@ksojecki/purpose-ui': patch
---

`SkipLink` focuses its target on click instead of relying on the `#main` fragment. On a page with `<base href="/">` the fragment resolved to `/#main` and left the current route. Modified clicks and a missing target still use the `href`.
