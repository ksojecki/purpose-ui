## Context

`IconButton` gives an icon-only button with an accessible name and tooltip. The Clipboard API needs a secure context and can reject, for example when permission is denied.

## Goals / Non-Goals

**Goals:** copy a string, confirm visibly and to screen readers, report failure.

**Non-Goals:** copying rich content or images, a fallback through `document.execCommand('copy')`, and toasts. Callers that want a toast use `onCopyResult` with `useToast`.

## Decisions

- **Built on `IconButton`.** The accessible name stays `label` the whole time; changing the name of a focused button is announced unevenly, so the result goes to a visually hidden `<output>` (implicit `role="status"`) next to the button.
- **Two-second confirmation.** After success the icon is `TbCheck` and the status text is `copiedLabel`; after failure the icon is `TbX` and the text is `failedLabel`. Both reset after 2000 ms. A second click restarts the timer.
- **No clipboard means failure.** When `navigator.clipboard` is missing (an insecure origin), the button reports `failed` instead of throwing.
- **Native button props pass through** except `onClick`, `children` and `type`.

## Risks / Trade-offs

- The status region text clears after two seconds, so a screen reader that was busy may miss it. The visible icon also changes, and `onCopyResult` lets callers add a toast.
