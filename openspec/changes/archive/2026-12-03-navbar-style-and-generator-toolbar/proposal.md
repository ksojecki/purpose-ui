# Proposal

## Why

Every generated theme gets a dark navbar. A reader who wants a light header has to pin `navbar-bg` and `navbar-content` by hand in `overrides` for both schemes, and the generator has no control for it. "Use on this site" sits at the bottom of the Export menu, below the fold on a phone. The generator toolbar also lines up badly: a `SegmentedControl` is about 14 px taller than an `Input` of the same size, and the passing contrast status is a ghost button that reads as a stray label.

## What Changes

- New top-level config field `navbar`: `strong` (default, today's dark navbar) or `light` (a pale neutral navbar with dark text in the light scheme, a raised surface in the dark scheme). It goes in the parser, `theme-config.schema.json` and the generator.
- The generator rail gets a Navbar control (Strong, Light) next to the shape controls.
- "Use on this site" moves from the Export menu to the toolbar, next to Share, so it is one tap away on every screen size. "Remove custom theme" stays in the Export menu.
- The passing contrast status becomes an outline button, like Export.
- `SegmentedControl` keeps the height of a `Button` of the same `size`: the track's padding and border come out of the option buttons.
- The wide docs layout (only the generator uses it) puts 16 px instead of 32 px between the page title and the body.
- The docs navbar hides its version badge below 640 px; the footer still shows the version, and the navbar no longer scrolls sideways at 320 px.

Public API: additive (`navbar` config field). `SegmentedControl` gets shorter at every size. Patch-level visual change plus a new optional field, so a **minor** changeset.

## Capabilities

### Modified Capabilities

- `ui-themes`: the config accepts `navbar`, and the navbar requirement covers both styles.
- `ui-docs`: the toolbar holds "Use on this site", and the rail has a Navbar control.
- `ui-forms`: `SegmentedControl` matches the height of a `Button` of the same size.
