# Design

## Context

`CopyButton` and `useCopy` already copy text and announce the result. What is missing is the frame around the value: a label, a box the value sits in, and wrapping. Inside a solid `Alert`, daisyUI sets the text colour on the alert element, but `Paragraph` overrides it with `text-base-content` and a bare ghost button reads `--btn-rest-fg`, which falls back to `--color-base-content`.

## Goals / Non-Goals

**Goals:**

- One component for "here is a value, copy it", used for tokens, IDs and URLs.
- Readable text and dismiss buttons in a solid alert in every palette, light and dark.

**Non-Goals:**

- A dedicated secret-reveal dialog. Apps compose `ModalWindow` + `CopyField` + a soft `Alert`; the usage skill names that recipe.
- Masking or "show/hide" for a stored secret (`PasswordInput` covers editable secrets).
- Editing the value. `CopyField` is read-only.

## Decisions

- **Group `data`, not `forms`.** The value is output, not input. A read-only `<input>` would cut off long tokens and adds form semantics (it would be submitted, and a screen reader calls it an edit box). The value is text in a `<span>` with `select-all`, so one click selects the whole value.
- **Name and description through a group.** The wrapper is a `<fieldset>` whose `<legend>` is the visible label, with `aria-describedby` on the hint. It is the native group element, so no `role` is needed. The button keeps a short visible text ("Copy") and is announced inside the named group, so labels such as "Copy Access token" are not needed.
- **Visible text on the button by default.** The copy button is the main action next to the value, so it shows `copyLabel` text with the copy icon, `size="sm"`, `purpose="utility"`. The utility purpose gives the neutral soft look the purpose table assigns to copying.
- **Box from tokens.** The value box uses `rounded-field`, `bg-base-200` and the `--hairline` border, like inline code at field size. The inner corner of the button is concentric with the box: box radius = button radius + inset. The value is a `<span>`, not `<code>`, so the global inline code chip does not draw a second box.
- **Paragraph inherits colour.** The default tone drops `text-base-content`, and muted becomes `text-current/70`. On page surfaces the computed colours do not change, because the body already sets base content. This also fixes `Paragraph` inside `Card`, `Hero` and any other coloured surface, without a rule for each one.
- **Ghost buttons in solid alerts.** One unlayered rule in `theme.css`: `.alert:not(.alert-soft) .btn-ghost` without a role class sets `--btn-rest-fg: currentColor`, and its hover tints with `currentColor` instead of base content. Alternative considered: setting `--color-base-content` on the alert. Rejected, because it also recolours inputs and soft buttons inside the alert, which keep their own surfaces.

## Risks / Trade-offs

- [A consumer relied on `Paragraph` forcing base content inside a coloured parent] → Only the colour inside coloured containers changes, and in those it was the bug. Mentioned in the changeset.
- [`text-current/70` needs `color-mix` support] → The theme already needs `color-mix` everywhere; no new browser requirement.
- [Selection on one click may surprise users who want to select part of an ID] → They can still copy with the button; the main use (tokens) wants the whole value.
