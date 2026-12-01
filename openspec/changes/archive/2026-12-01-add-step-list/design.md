## Context

Budget's `ImportProgress` renders one row per source account. Each row has a name on the left and status text on the right, a spinner before the text while the account imports, and `text-error` on the text when it fails. Status lives only in the visible text.

## Goals / Non-Goals

**Goals:**

- A list of steps with a status each, readable without colour and by screen readers.
- Translatable status words.

**Non-Goals:**

- A horizontal stepper or wizard navigation. daisyUI `steps` covers that look, and no app needs it yet.
- Clickable steps.
- Computing overall progress. `Progress` sits next to the list for that.

## Decisions

- **Ordered list.** Steps have an order, so the list is an `<ol role="list">`. The explicit role keeps list semantics in Safari once markers are hidden.
- **Icon plus hidden status word.** Each row shows an icon (dashed circle, spinner, check, alert) hidden from screen readers, and a visually hidden status word from `labels`. Colour and icon shape are not the only signal. Defaults are English: "Waiting", "In progress", "Done", "Failed".
- **`aria-current="step"` on the active row**, the ARIA value for the current step in a process.
- **`detail` is free content.** Budget shows row counts and error text there; failed rows render it in `text-error`.
- **No live region.** The list does not announce changes. Pages that need an announcement pair it with `Progress` or a `Toast`, as Budget does with `Progress`.

## Risks / Trade-offs

- Several rows can be `active` at once. The component does not prevent it; each gets `aria-current="step"`.
