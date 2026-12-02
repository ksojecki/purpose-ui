---
'@ksojecki/purpose-ui': minor
'@ksojecki/purpose-ui-docs': minor
---

Add `ToastProvider` and `useToast` to `@ksojecki/purpose-ui/feedback`. The provider queues toasts in one `ToastRegion`, hides them after `duration` (5000 ms by default; `null` keeps them) and keeps the newest `max` (3). `useToast()` returns `{ show, dismiss }`; `show` returns the toast's id. Without a provider both do nothing.
