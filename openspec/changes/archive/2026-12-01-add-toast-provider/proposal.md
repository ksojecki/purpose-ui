## Why

Budget's `ToastProvider` and transport-heat-map's `StatusToasts` each wrap `Toast` with their own auto-hide timer and visible-toast limit. The library has `Toast` and `ToastRegion` but no queue, so every app writes the timer, the limit and the context again.

## What Changes

- Add `ToastProvider` and `useToast` to the `feedback` export group (`@ksojecki/purpose-ui/feedback`).
- `ToastProvider` renders one `ToastRegion` after its children and keeps the queue. `useToast()` returns `{ show, dismiss }`; `show(message, { purpose, duration })` returns the toast's id.
- Toasts hide after `duration` (default 5000 ms; `null` keeps a toast until dismissed). Only the newest `max` toasts (default 3) stay visible. Every toast has a dismiss button named by `dismissLabel` (default "Dismiss").
- Without a provider, `useToast()` returns functions that do nothing, so components that show toasts still render in isolation and in tests.
- Add a docs page with examples.
- Public API: additive only. Release: minor bump.

## Capabilities

### New Capabilities

- `ui-feedback`: feedback components in the `feedback` export group. This change adds the toast queue requirements.

### Modified Capabilities

None.

## Impact

- `src/feedback/ToastProvider.tsx`, `src/feedback/ToastProvider.spec.tsx`, `src/feedback/index.ts`.
- `docs/src/content/components/toast-provider.mdx`, `docs/src/examples/toast-provider/*.tsx`.
- `skills/purpose-ui/SKILL.md` and a `.changeset/` entry (minor).
- Consumers: Budget's `ToastProvider.tsx` can be deleted once a `next` build carries this. Transport-heat-map's `StatusToasts` derives toasts from state, so it can call `show` from an effect or keep its own rendering.
