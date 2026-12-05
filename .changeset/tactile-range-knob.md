---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': patch
---

In Tactile, Range is a round knob on a narrow recessed groove, and the fill runs inside the groove up to the knob. Default keeps daisyUI's slider. A new theme token, `range-knob`, switches the shape: Tactile sets it to `1`, and an override of `0` keeps the Default slider in a Tactile theme. `Range` now adds the `purpose-range` class and sets `--range-ratio` inline; a raw daisyUI `.range` keeps its look in both styles.
