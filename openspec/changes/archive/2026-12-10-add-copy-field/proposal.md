# Proposal

## Why

The library has no way to show a value for the user to copy, so apps build one by hand. Two apps did it for one-time tokens: web-projects PR 515 put the token, a copy button and a Done button inside a solid warning `Alert`, and the recepturomat printer dialog draws its own box around a `<code>`. In the alert version the text is unreadable in dark mode, because `Paragraph` and the bare ghost button keep the page's text colour on the alert's fill.

## What Changes

- Add `CopyField` to `@ksojecki/purpose-ui/data`: a labelled, read-only value in monospace that wraps instead of being cut off, with a built-in copy button and an optional hint.
- `Paragraph` with the default tone inherits the colour of its container instead of setting `base-content`. The muted tone is the inherited colour at reduced strength.
- Bare ghost buttons (`dismiss` and other neutral ghost actions) inside a solid `Alert` take the alert's content colour, as the `Toast` dismiss button already does.
- Usage skill: an intent row for copying a value and one for showing a secret once (`ModalWindow` + `CopyField`), and an `Alert` rule that keeps values, code and rows of buttons out of alerts.

Public API: one new export (`CopyField`, `CopyFieldProps`). No breaking change. Release: **minor**.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-data`: adds the `CopyField` requirements.
- `ui-feedback`: content in a solid alert stays readable.
- `ui-typography`: `Paragraph` text colour follows its container.

## Impact

- `src/data/CopyField.tsx`, `src/data/index.ts`, `src/typography/Paragraph.tsx`, `theme.css`.
- Docs: a new `copy-field` page and examples, updates to the Alert and Paragraph pages.
- `skills/purpose-ui/SKILL.md`.
- Follow-up in web-projects (not in this change): replace `CreatedTokenBanner` and the recepturomat printer token box with `ModalWindow` + `CopyField` once the release is out.
