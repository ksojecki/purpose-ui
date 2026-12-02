## Context

`Input` passes everything to a native `<input>`, so number fields get strings and each app parses them. daisyUI 5 puts a suffix inside a field by making a wrapper the `input` and the native input borderless inside it.

## Goals / Non-Goals

**Goals:**

- A number value in and out, with a single meaning for an empty field.
- A unit suffix that sighted and screen reader users both get.

**Non-Goals:**

- Locale formatting while typing (for example "1 240,50"). Native number inputs accept the browser's decimal separator; a formatted text field is a separate component.
- Custom stepper buttons. The native spinner and arrow keys stay.
- Clamping to `min`/`max`. The browser reports them as validity; apps validate on submit.

## Decisions

- **`value: number | null`, `onValueChange`.** `null` means empty, so apps choose the default (`?? 0`) instead of the component. The prop is not `onChange`, which would clash with the native event handler type; `onChange` is omitted.
- **Parse with `Number` on the input's value.** The browser gives `""` for both empty and invalid partial input such as "-", so both report `null`. React leaves a number input alone while its text equals the value numerically, so partial input such as "1." is not overwritten.
- **Unit in a wrapper.** With `unit`, the wrapper `div` gets the `input`, size, error and width classes and the native input sits inside without its own border. The unit is a `span` with an id that joins `aria-describedby`, so a screen reader reads "Amount, edit text, 250, g". The wrapper is a `div` because `Field` already renders a `label` for the input.
- **Reuse `Field` and `fieldDescribedBy`** for label, hint and error, as `Input` does.

## Risks / Trade-offs

- A click on the unit text does not focus the input. The input fills the rest of the field, so the unit is a small target.
