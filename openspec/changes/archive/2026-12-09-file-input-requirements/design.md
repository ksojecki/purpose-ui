## Context

`FileInput` renders a drop zone over a native `<input type="file">`. Callers previously put file constraints in `hint`, which `Field` renders beneath the zone, and the zone used `border-2 border-dashed bg-base-100`.

## Decisions

1. **Dedicated `requirements` prop**: Keep `hint` for general field guidance below the control and add `requirements?: string` for file constraints rendered directly under `dropText` inside the drop zone. Wire `${controlId}-requirements` into `aria-describedby` whenever `requirements` is shown (`files.length === 0`), so screen readers still announce constraints when `hint` is omitted.
2. **Solid recessed well**: Replace `border-2 border-dashed bg-base-100` with `purpose-file-zone`, a 1px solid `var(--control-border)` border on `bg-base-200/45`. In `theme.css`, `.purpose-file-zone:not(:has(input:disabled))` uses `box-shadow: var(--recessed-shadow, var(--shadow-xs))`, matching `.input` and `.textarea` in both Default and Tactile. Dragging applies a soft 2px primary halo (`color-mix(in oklab, var(--color-primary) 20%, transparent)`).
3. **Stacked vs compact layout**: In `md` and `lg`, the upload icon sits inside a small `rounded-field` tile (`bg-base-100 border-(--hairline)`) above the centred prompt and requirements. In `xs` and `sm`, the icon stays inline beside a `min-w-0 flex-1` stack of `dropText` and `requirements`, so long translated strings wrap without overflowing.
