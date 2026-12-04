# Design

## Config and CSS

Update the public theme config type, runtime validation and published JSON schema together. Keep version 1 and use the same schema and validation for both styles. Resolve the omitted value to Default when deriving tokens. Preserve the existing Default serialization, including CSS declaration order, theme names and selectors. Keep the starter config compatible.

Derive the existing scheme, palette, layout and contrast tokens. Apply style defaults per scheme, then merge the corresponding user overrides before building the contrast report and CSS. Start with `paper-shadow`, `elevation-*`, `control-border` and `surface-highlight`. Where distinct raised, recessed or pressed treatments need separate tokens, register them in the existing override mechanism for both styles. Use shared CSS fallbacks for legacy themes so they need no new declarations. Use palette tokens for fills and foregrounds.

Keep presentation in shared CSS and use existing component classes where they identify the right surface or state. Add a styling hook only when the existing markup cannot express the requirement. Preserve sizing, layout, semantics and the `purpose`, `tone` and `variant` contracts. Apply elevation to framed surfaces and overlays. Existing plain layout variants stay flat. Use the existing focus indicator and selectors for native and ARIA-disabled states. A pressed action changes depth without shifting the layout.

## Generator and docs

Wire the style choice through the existing generator state, preview, export and restore paths. Old drafts and links resolve to Default. The selected style survives a scheme change. Use the same generic palette and shared screen fixture across both style previews so the comparison shows depth independently of palette.

The component mock and the written navbar and heading brief govern the visual acceptance criteria. The pasted mock labels do not resolve to image files. The workspace contains a component comparison PNG from the earlier round. Use the written criteria for the navbar and heading until the dedicated mock is available.
