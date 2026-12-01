## Context

Budget mounts a provider near the root and calls `showToast(message, purpose)` from pages. It hides toasts after 5 s and keeps the newest 3. Transport-heat-map hides its toasts after 8 s.

## Goals / Non-Goals

**Goals:**

- One provider and hook that cover Budget's use without app code.
- Per-toast `purpose` and `duration`, and a way to dismiss a toast from code.

**Non-Goals:**

- Action buttons inside toasts, or toast deduplication. No app needs them yet.

## Decisions

- **`show` returns an id; `dismiss(id)` removes it.** A caller can replace a "Saving…" toast with the result.
- **`duration: null` keeps a toast until it is dismissed.** Use it for messages people must read; the default 5000 ms matches Budget.
- **The oldest toasts drop out past `max`.** This matches Budget's `.slice(-3)`.
- **Every queued toast is dismissable.** The provider passes `dismissLabel` to each `Toast`, so a person can close a toast before it hides.
- **No-op default context.** `useToast()` outside a provider does nothing instead of throwing, as Budget does today.

## Risks / Trade-offs

- Timed toasts disappear without a pause on hover or focus. Messages are also announced through the region's live output, and `duration: null` is there for messages that must stay. A pause can be added later without API changes.
