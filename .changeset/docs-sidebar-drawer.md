---
'@ksojecki/purpose-ui': minor
---

`SideNav` takes `open` and `onOpenChange` to control its drawer from a button elsewhere, and `openLabel` is now optional: without it no button is rendered. Without `open`, the drawer keeps its own state as before.

`Navbar` takes a `start` slot, rendered before the brand link. It no longer renders an empty inline navigation landmark when it has no `items`.
