---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': patch
---

Tactile polish. Menus, popovers and dialogs have a 1px top highlight and a short sheen in place of a full-height gradient, so long menus no longer have a lighter top in dark. A new Tactile token, `choice-cap`, makes the Switch and Range knobs light caps in both schemes: the Switch track fills with the role colour when on and shows `base-200` when off, and the selected SegmentedControl option takes the Tactile highlight and, in dark, sits a little lighter than its track. An override of `0` keeps the Default colours.

In both styles, the Switch knob is centred: daisyUI's 2.5px padding at `toggle-sm` is rounded to 3px, so the knob is 1px smaller and the switch 1px narrower. In Tactile its recess and sheen are even top to bottom. SegmentedControl options now use the track's corner radius minus the 3px inset, so the corners are concentric, and elements with `tabindex="-1"` (page containers, skip-link targets, Drawer panels) no longer draw a focus ring when a script or a tap moves focus to them.
