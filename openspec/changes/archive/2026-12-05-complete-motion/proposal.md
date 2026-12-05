# Proposal

## Why

Purpose UI has motion tokens and a few entry animations, but the motion stops halfway. A Drawer slides in and vanishes on close, and its backdrop appears without a fade. A dismissed toast disappears in one frame and the stack jumps. Combobox lists, tab panels, the expanded BottomSheet body and the ConsentBanner appear without any transition, while Popover and Dropdown only fade. The `drawer-start` keyframe also slides from the left in a right-to-left page.

Separately, `ToastRegion` has no z-index, so on the docs site toasts render behind code blocks and other positioned content.

## What Changes

- `theme.css` adds `--motion-ease-exit` for exits and two utilities: `animate-pop-in` for lists that open under a field and `animate-toast-out`, which fades a toast and then collapses its height and the stack gap.
- Drawer moves from a keyframe to transitions on the dialog, the panel and `::backdrop`, so it slides in and back out, the backdrop fades both ways, and the start side follows `dir="rtl"`. The backdrop uses `--overlay-backdrop`, like the other overlays.
- ToastProvider keeps a dismissed or expired toast mounted until its exit animation ends. While it leaves it is `inert`, hidden from assistive technology and not counted toward `max`.
- Popover, Dropdown and the desktop NavMenu panels grow from 98% as they fade in, and shrink as they fade out.
- The Combobox list pops in, the Tabs panel and the expanded BottomSheet body fade in, ConsentBanner slides up, ConfirmDeletePanel fades in and CopyButton pops in its result icon.
- `ToastRegion` gets `z-[1100]`, the layer the ConsentBanner comment already assumed.
- Reduced motion turns all of it off; a dismissed toast then goes at once.

Public API: no props or exports change. `theme.css` gains a token and two utilities, so the release is **minor**. Default and Tactile both change in the same way, since motion does not depend on the style.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-themes`: motion tokens and utilities, and which components animate.
- `ui-overlays`: Drawer slides out and follows the reading direction.
- `ui-feedback`: toasts leave with an animation; the toast region stacks above page content.

## Impact

- `theme.css`, `src/internal/popoverFade.ts`, a new `src/internal/exitAnimation.ts`.
- Drawer, ToastProvider, Toast, Combobox list, Tabs, BottomSheet, ConsentBanner, ConfirmDeletePanel, CopyButton.
- Docs: theming guide Motion section, Drawer, Toast and ToastProvider pages, README and the theming skill.
