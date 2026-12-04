# Refine Tactile depth

## Why

The first Tactile release reads well in light. In dark, black inner shadows on near-black surfaces barely show, so the current navbar tab and framed panels look the same as in Default. The DataTable frame also has square corners next to rounded cards, and filled actions give no depth feedback on hover.

## What changes

- Dark Tactile panels and cards get a faint light rim, and recessed surfaces get a deeper inner shadow with a lighter lower lip, so depth shows on dark surfaces.
- The DataTable frame takes the box radius.
- A new `action-hover-shadow` token lifts enabled filled actions on hover in Tactile. Default leaves it unset and keeps its current hover.
- Remove the `add-tactile-style` change that came back as active when #148 merged after #149.

The new override token is a minor release. Default output stays byte for byte the same.

## Capabilities

- `ui-themes` updates the Tactile depth requirement.
