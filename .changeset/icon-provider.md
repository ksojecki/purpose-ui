---
'@ksojecki/purpose-ui': minor
---

**BREAKING:** when you upgrade:

1. Wrap the app root, above error boundaries, in `PurposeUIProvider`.
2. Install `react-icons` (`pnpm add react-icons`) to use `tablerIcons`, or pass a set of your own.
3. Change icon imports from `@ksojecki/purpose-ui/icons` to `react-icons/tb`, and `IconType` to `react-icons`. These imports need `react-icons` installed.

```tsx
import { PurposeUIProvider } from '@ksojecki/purpose-ui/provider';
import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';

<PurposeUIProvider icons={tablerIcons}>
  <App />
</PurposeUIProvider>;
```

The month arrows of `Calendar` and `DatePicker` now come from the set too. With `tablerIcons` they are chevrons like those of `Pagination`; `DatePicker` showed filled triangles before.

A component that draws a built-in icon throws without the provider. The type check does not report the missing provider.

`IconProvider` from `@ksojecki/purpose-ui/icons` sets the icons too, for a whole app or a part of it.

The new `@ksojecki/purpose-ui/tabler-icons` subpath exports `tablerIcons`, the icons the components drew before. `react-icons` is now an optional peer that only this subpath imports.
