---
'@ksojecki/purpose-ui': minor
---

Add ergonomic props across form, feedback, layout, navigation, and overlay components:

- `SearchInput`: optional controlled `value` and `onValueChange`, plus `ref` forwarding to the input.
- `ConfirmDialog`: optional `error` alert rendered below the body.
- `ModalWindow`: optional controlled `open` prop alongside `api`.
- `FormActions`: make `onCancel` and `cancelLabel` optional for submit-only forms.
- `EmptyState`: optional decorative `icon` prop above the title.
- `FileInput`: optional `clearOnSelect` prop to reset the native input after `onChange`.
- `PageHeader`: optional `back` slot that shares a top row with `actions` on small screens.
- `LoadingState`: optional `delayMs` prop to avoid flashing on fast loads.
- `Link`: render the purpose's default icon when `asButton` and `square` are set without `children`.
