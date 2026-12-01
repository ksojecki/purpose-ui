---
'@ksojecki/purpose-ui': patch
---

The contrast check fails a `var()` alias whose fallback has unmatched `[]`/`{}` brackets or an uppercase `VAR()`, instead of measuring the token.
