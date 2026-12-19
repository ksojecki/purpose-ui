---
'@ksojecki/purpose-ui': patch
---

Layer the default `:focus-visible` rule in `theme.css` inside `@layer utilities` with `:where(...)` so Tailwind `focus-visible:outline-*` utilities and unlayered app overrides (such as inset focus rings on edge-to-edge widgets) take effect instead of being overridden.
