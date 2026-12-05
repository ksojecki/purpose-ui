# Design

## Context

`theme.css` defines `--motion-fast`, `--motion-base`, `--motion-slow` and `--motion-ease`, five keyframe utilities and a reduced-motion block that sets `animation: none` on every `animate-*` class. daisyUI already animates the modal, the collapse inside `details`, tooltips and the toast entry, each inside `prefers-reduced-motion: no-preference`. Native popovers fade through `POPOVER_FADE`, using discrete transitions and `@starting-style`.

## Goals and non-goals

Goals: every element that opens also closes with motion where the platform allows it, one exit curve, no new props, reduced motion respected everywhere.

Non-goals: animated layout of lists in general, a sliding tab indicator, a motion preference separate from `prefers-reduced-motion`, and changing daisyUI's own modal, collapse and tooltip transitions.

## Decisions

### Exits use CSS where the element stays in the DOM

A closed `<dialog>` and a closed popover stay in the DOM, so their exit is a transition with `transition-behavior: allow-discrete` on `display` and `overlay`, which keeps them in the top layer until the slide ends. Drawer follows the pattern of daisyUI's modal and of `POPOVER_FADE`: the panel's resting state is off screen, `[open]` moves it in, and `@starting-style` gives the entry its start. Firefox does not transition `overlay` yet, so there the drawer closes at once; the entry still animates.

The drawer rules live in `theme.css` under `@layer components`, keyed by `data-drawer` and `data-drawer-panel`. Tailwind classes cannot express the logical offset that flips under `:dir(rtl)`. The keyframe utilities `animate-drawer-start` and `animate-drawer-end` stay exported for consumers.

### Exits use the Web Animations API where React unmounts

A toast leaves the DOM when the provider drops it from state, so CSS alone cannot play its exit. The provider marks the toast `leaving`, which adds `animate-toast-out`, `inert` and `aria-hidden`, and removes it when the animations on that element finish. `whenExitAnimationEnds` reads `element.getAnimations()`: with no running animation (reduced motion, where `theme.css` drops it, or jsdom, which has no `getAnimations`) it calls back at once, so there is no timer to drift from the CSS duration and tests stay synchronous. A cancelled animation counts as finished.

Rejected: a timeout matching `--motion-slow`. It duplicates the CSS value in JavaScript and waits for nothing under reduced motion.

### Toast collapse

`toast-out` fades and scales over the first 60%, then animates `height` to 0 and a negative top margin of 0.5rem, daisyUI's toast gap. The height step needs `interpolate-size`; where it is missing the height snaps at the end, after the toast is already invisible. `overflow: clip` comes in with the collapse so the shadow is not cut while the toast is still visible.

### Combobox closes at once

The list pops in, but closing is immediate: a chosen option fills the field in the same frame and the next keystroke never lands in a list that is fading out.

### Toast region stacking

`ToastRegion` sets `z-[1100]`. The ConsentBanner docs already place it at 1200, above toasts at 1100.

## Risks

- A consumer who styled `dialog[data-drawer]::backdrop` sees the colour now come from `--overlay-backdrop`, which is 25% `base-content` in light palettes rather than 40%, and the palette scrim in dark ones.
- Popover panels now carry `scale`. A consumer class that sets `scale` on the panel through `contentClassName` competes with it.
