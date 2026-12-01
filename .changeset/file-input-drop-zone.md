---
'@ksojecki/purpose-ui': minor
---

Redesign `FileInput` as a drop zone: drag files onto it or click it to open the picker, see the selected files with their sizes, and clear them with a remove button. Dropped files are checked against `accept`. New optional props `dropText`, `browseText`, `removeLabel`, `rejectText` and `onReject`. It is still a native file input with the same props and `onChange` event; `xs` and `sm` render a compact one-row zone.
