---
'@ksojecki/purpose-ui': minor
---

New `PurposeUIProvider` in `@ksojecki/purpose-ui/provider` sets up an app's icons, router and colour scheme in one place. Only `icons` is required:

```tsx
import { PurposeUIProvider } from '@ksojecki/purpose-ui/provider';
import { reactRouter } from '@ksojecki/purpose-ui/react-router';
import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';

<PurposeUIProvider
  colorScheme={{ palette: 'ocean', storageKey: 'my-app-theme' }}
  icons={tablerIcons}
  router={reactRouter}
>
  <App />
</PurposeUIProvider>;
```

- `colorScheme` applies the visitor's stored light, dark or system choice on every page. `useColorScheme` reads and sets it.
- `ColorSchemeOptions` uses the provider's `colorScheme` when you leave out `palette` and `storageKey`. With both props it works as before, and now also follows a choice made in another tab. `ColorSchemeOptionsProps` is now a type instead of an interface.
- `theme-init.js` accepts `data-palette` and then applies a stored light or dark choice before first paint.

`IconProvider` and `ReactRouterProvider` stay, for changing one setting in part of an app.
