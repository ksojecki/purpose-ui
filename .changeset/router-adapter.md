---
'@ksojecki/purpose-ui': minor
---

**BREAKING:** if your app uses React Router, wrap it in `ReactRouterProvider` when you upgrade:

```tsx
import { ReactRouterProvider } from '@ksojecki/purpose-ui/react-router';

<ReactRouterProvider>
  <RouterProvider router={router} />
</ReactRouterProvider>;
```

Without the provider every link loads a new page and `PublicLayout` renders no child route. The build and the type check do not report the missing provider.

`navigation`, `layout` and `overlays` now build and render without `react-router`, with plain anchors as links. Only the new `@ksojecki/purpose-ui/react-router` subpath imports it. `PublicLayout` has a new `page` prop for the main content of an app without a router outlet.
