---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': minor
---

`ColorWheel` works better on touch screens and shows the sRGB gamut clearly.

- The area outside the sRGB gamut is a flat surface with an outline on the edge, instead of faded clamped colours.
- `maxChroma` accepts `'auto'`, now the default: the rim fits the handles and the gamut at the current lightness, and stays put during a drag. Pass `maxChroma={0.2}` for the old fixed rim.
- Each handle has a touch target at least 44 px across. A press inside a target grabs that handle, the main one first. A press away from every handle moves the main handle, not the nearest one.
- Handles on the same point are drawn side by side, so each can be seen and dragged.
- `size="fluid"` fills the container's width up to 352 px.

Theme generator: dragging a linked handle turns the whole harmony instead of pinning the seed. Secondary, accent and neutral get a link toggle, and typing a colour into a linked seed shows a notice with Undo.
