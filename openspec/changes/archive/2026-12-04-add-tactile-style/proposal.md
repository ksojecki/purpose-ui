# Add the Tactile style

## Why

Give consumers a second visual style with raised actions, recessed fields and clearer separation between panels and overlays. A consumer should be able to apply Tactile to an existing palette by changing one field.

## What changes

- Add optional `style: "default" | "tactile"` to the version 1 theme config, CLI and generator. An omitted style keeps existing output.
- Apply Tactile to the existing component APIs and document both styles on one sample screen in light and dark.
- Keep the same configuration options and token overrides for both styles.

The optional public theme config field warrants a minor release. Component props and exports stay compatible.

## Capabilities

- `ui-themes` defines style selection, CSS compatibility, token precedence and component rendering.
- `ui-docs` adds a generator control and a side-by-side comparison.
