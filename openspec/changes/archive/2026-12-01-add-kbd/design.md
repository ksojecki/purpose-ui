## Context

`<kbd>` is the HTML element for user input from a keyboard. daisyUI's `kbd` class draws it as a key cap, with `kbd-xs` to `kbd-lg` sizes.

## Goals / Non-Goals

**Goals:** a styled `<kbd>` that sits inline in text, in four sizes.

**Non-Goals:** registering shortcuts, detecting the platform (Ctrl or ⌘), or a combination component. Callers write combinations as several `Kbd` elements with text between them.

## Decisions

- **One key per element.** `<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>` keeps each key cap separate and reads naturally to screen readers. A `keys` array prop would hide the separator text from translators.
- **Native props pass through** (`title`, `aria-label`), so callers can name a symbol key such as `⌘` with `title`. `aria-label` on a `<kbd>` is not read by every screen reader, so the docs recommend naming symbol keys in the text.
- **Size names match `Button`** (`xs`, `sm`, `md`, `lg`), default `sm` so the key fits inside body text.

## Risks / Trade-offs

- Symbol-only keys depend on the caller giving text alternatives; the docs show the pattern.
