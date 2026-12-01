---
'@ksojecki/purpose-ui': patch
---

The contrast check fails a `var()` alias whose fallback contains square brackets or an uppercase `VAR()`, instead of measuring the token.
