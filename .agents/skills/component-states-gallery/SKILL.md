---
name: component-states-gallery
description: Render every action and form control from the docs examples in rest, hover and keyboard-focus states side by side, with measured height, corner radius, padding and font size. Flags mismatched heights and radii at the same size, missing focus or hover feedback, focus that changes the size, transition all and disabled controls with a pointer cursor. Use after changing buttons, inputs, theme.css or control tokens, or when the UI looks inconsistent.
---

# Component states gallery

Controls look sloppy when a button and an input of the same size are 2px apart, or when one control has a focus ring and its neighbour doesn't. This skill puts them next to each other so that shows.

## Run it

Serve the docs on port 4600 as in the `docs-site-audit` skill, then:

```sh
node .agents/skills/component-states-gallery/scripts/states.mjs
```

By default it visits every page under `/components/` linked from the docs home page and picks up the buttons, links styled as buttons, inputs, selects, textareas, switches, comboboxes and tabs inside example previews. Disabled, loading (`aria-busy`) and error (`aria-invalid`) states come from the examples that already show them; add an example to the component's docs page when a state is missing, since users need it there too.

Flags: `--pages /components/button/,/components/input/`, `--palette budget`, `--scheme dark`, `--out DIR`. Run it at least once in light and once in dark.

Open `review-output/component-states-gallery/index.html`: controls are sorted by size and height, with rest, hover and focus captures in columns. `summary.md` lists the automatic findings and `controls.json` every measurement.

## Check by eye

- Inline controls of the same size share height, radius and font size, so a button sits flush next to an input.
- The focus ring looks the same on every control, isn't clipped by the container and doesn't move the layout.
- Hover changes are subtle and the same across purposes; soft and outline variants still read as buttons.
- Disabled looks disabled in every palette, not only lighter in one.
- Loading keeps the button width.
- Icons are optically centred in square buttons.

## Report

Group findings by the token or rule that causes them (for example `--size-field`, `.btn:active` in `theme.css`), not by component, so one fix covers every control.
