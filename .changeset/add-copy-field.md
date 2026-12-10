---
'@ksojecki/purpose-ui': minor
---

Add `CopyField` to `@ksojecki/purpose-ui/data`: a labelled, read-only value with a copy button for tokens, keys, IDs and links. The value is monospace and wraps, so a long token is never cut off. To show a secret once, put it in a `ModalWindow` with a soft warning `Alert`.

Text in a high emphasis `Alert` is readable again. `Paragraph` no longer sets its own text colour: the default tone uses its container's colour and `muted` shows that colour at 70%. On the page nothing changes. Inside a coloured surface, such as a solid alert, the paragraph now matches the surface's text. Bare ghost buttons, such as `dismiss`, take a solid alert's content colour at rest and on hover.
