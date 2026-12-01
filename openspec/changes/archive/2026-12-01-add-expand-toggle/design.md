## Context

`IconButton` already handles icon-only buttons with a label and tooltip, and `Button` handles text buttons. The three consumers need the same `aria-expanded` wiring and chevron on top of one of the two.

## Decisions

- **Built on `IconButton` or `Button`.** Icon-only renders `IconButton`; `showLabel` renders `Button` with the label and the chevron. Styling props pass straight through, so the toggle looks like its neighbours.
- **`onExpandedChange(next)` over `onClick`.** The caller gets the new state and does not have to negate it, which matches `BottomSheet`'s `onOpenChange`.
- **`controls` is an id, not a ref.** It maps to `aria-controls`. The caller owns the region and its id, as Budget does with `useId`.
- **One label.** `aria-expanded` already tells screen readers the state, so the label names what the toggle shows ("Optional filters"). A caller that wants "Show more" and "Show less" can pass a different label for each state.

## Non-Goals

- Animating the region. The toggle only reports its state; the caller shows or hides the content.
