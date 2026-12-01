## Context

A `<dl>` may wrap each `<dt>`/`<dd>` group in a `<div>`, which keeps the semantics and lets each pair be laid out as a unit.

## Goals / Non-Goals

**Goals:** native `dl`/`dt`/`dd` semantics, a two-column layout that stacks on narrow screens, and theme-token text styles.

**Non-Goals:** several descriptions per term, borders or a boxed frame, inline editing.

## Decisions

- **Items, not children.** `items` matches `Legend` and `StepList` and keeps markup out of app code. Each pair renders in a `<div>`.
- **Columns with subgrid.** In `columns` the `<dl>` is a grid with a `minmax(0,12rem)` term column from `sm` up, and each pair `<div>` spans both columns with `grid-cols-subgrid`, so every term lines up. Below `sm` the pairs stack.
- **Text styles.** Terms are `font-semibold`; descriptions use the body text colour and reset margins and padding with `!` so docs `Prose` styles do not indent them.
- **Unboxed.** The list has no frame, following the library's default for layout blocks.

## Risks / Trade-offs

- Long terms wrap inside the 12rem column. Callers with longer terms can use `stacked`.
