## Context

Swatch colours come from data (category palettes, a gradient for "automatic"), so they are set with inline styles in the library. Choosing one colour from a set is a single choice, which a radio group already models.

## Decisions

- **Native radios, not `aria-pressed` buttons.** A visually hidden `<input type="radio">` gives one Tab stop, arrow-key selection and form submission, with no extra ARIA. The visible swatch is a decorative span styled with `peer-checked` and `peer-focus-visible`.
- **Same shape as `RadioGroup`.** `Field` provides the legend, hint and error, and the inputs sit in a `role="radiogroup"` with `aria-invalid` when there is an error.
- **`color` is a CSS `background`.** One prop covers plain colours, theme variables and gradients.
- **`description` is a tooltip and an accessible description.** It goes in `title` and in a `hidden` element that the input's `aria-describedby` points at, so screen readers hear "used by Groceries" after the colour name. `marked` only draws the dot.
- **No "none" state built in.** An "automatic" or "no colour" choice is a normal option with its own value, as Budget does.

## Non-Goals

- Free colour entry. Use `ColorInput`.
