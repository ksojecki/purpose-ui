---
'@ksojecki/purpose-ui': minor
---

Animate exits as well as entries. Drawer slides its panel back out and fades its backdrop, and its start side follows `dir="rtl"`. ToastProvider plays an exit before it removes a toast: the toast fades, then the stack closes up. Popover, Dropdown and the desktop NavMenu panels grow from 98% as they open. The Combobox list pops in, the Tabs panel and the expanded BottomSheet body fade in, ConsentBanner slides up, ConfirmDeletePanel fades in and CopyButton pops in its result icon.

`theme.css` adds `--motion-ease-exit` and the `animate-pop-in` and `animate-toast-out` utilities. Reduced motion turns all of it off.

`ToastRegion` now sits at `z-[1100]`, so toasts no longer render behind positioned page content. The Drawer backdrop takes `--overlay-backdrop`, like the other overlays.
