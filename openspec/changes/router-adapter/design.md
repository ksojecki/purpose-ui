# Design

## Context

See proposal.md for the motivation. Eight components import `react-router` at runtime, and three more import its `To` type. They use four things from it: `Link`, `NavLink`, `Outlet` and `useLocation().key`.

The library builds one entry per export group, and Vite puts modules shared by several entries into shared chunks. A context defined in `src/internal/` is therefore the same object in `navigation`, `layout`, `overlays` and a new entry.

## Goals / Non-Goals

**Goals:**

- One implementation of each component for both modes.
- With the provider, the same markup and behaviour as today.

**Non-Goals:**

- Adapters for Next.js or TanStack Router, or a public API for writing one. The context stays internal until an app needs it.
- `basename` or route-relative `to` without a router.
- Any visual change. Default and Tactile render as before.

## Decisions

### An adapter in React context

`src/internal/routerAdapter.tsx` holds the package's `To` type, the `RouterAdapter` type, its context and `useRouterAdapter()`:

| Member            | With `ReactRouterProvider`                        | Default                                                          |
| ----------------- | ------------------------------------------------- | ---------------------------------------------------------------- |
| `Link`            | React Router `Link`                               | `<a href>`                                                       |
| `NavLink`         | React Router `NavLink`                            | `<a href>` with `aria-current` and the `isActive` class callback |
| `Outlet`          | React Router `Outlet`                             | renders nothing                                                  |
| `LocationWatcher` | calls `onChange` when `useLocation().key` changes | calls `onChange` when `window.location.href` changes             |

`src/react-router/index.ts` exports only `ReactRouterProvider`, which passes a module-level constant adapter to the context. The constant keeps component types stable between renders. The location is a component because the hooks lint rejects a hook read from context. The provider calls no router hook itself, so it can sit above or below the router.

Alternatives considered:

- **Separate subpaths for components that need no router** (such as `/tabs`): no breaking change, but `Link`, `SideNav` and `Navbar` would still need React Router.
- **A second set of router-free entries**: no breaking change, but every group has two import paths and the docs, catalogue and skill have to explain both.
- **A `linkComponent` prop**: each link would need it, and it does not cover active state, the outlet or the `SideNav` drawer.
- **Detecting React Router at runtime**: the library would have to import it, which is the failure this change removes.

### Plain anchors are the default

An app without a router needs no setup. The cost falls on React Router apps, which add one provider. Throwing without a provider would be easier to notice, but would make every router-free app configure something.

### Location without a router

The default `NavLink` and `LocationWatcher` read `window.location.href` with `useSyncExternalStore`, subscribed to `popstate` and `hashchange`. The server snapshot is an empty string, which means "unknown": no link is active, and `LocationWatcher` does not report the change from empty to the real URL. That keeps a drawer that starts open from closing at hydration.

Matching follows React Router's `NavLink`: case-insensitive, whole path segments, the same trailing-slash handling, and `/` matches only the root. The target resolves with `new URL(href, location.href)`, and another origin never matches.

### `page` on PublicLayout

`children` already holds megamenu items, so the main content needs its own prop. Renaming `children` would break every current user of it for no gain here.

### Own `To` type

`To` becomes `string | { pathname?: string; search?: string; hash?: string }`, the same structure as React Router's type, so existing calls still type-check. The published declarations then carry no `react-router` import outside the new subpath.

## Risks / Trade-offs

- [A React Router app upgrades without the provider and gets full page loads with no error] → The changeset starts with the required step and a code sample; README, Getting started and the usage skill repeat it. Consumer apps get the provider in the same PR as the version bump.
- [Without a provider, `history.pushState` fires no event, so active links go stale in an app with its own routing] → Document it. They catch up on the next render or history event.
- [Without a provider, following a link to the hash already in the URL leaves the drawer open] → Accepted: the location does not change.
- [Shared chunks split the context into two copies] → A test on the packed library renders `Link` from `navigation` under the provider from `react-router` and checks that it navigates.

## Migration Plan

1. Release as a minor version.
2. In each React Router app, bump the package and wrap the app in `ReactRouterProvider` in one PR.
3. To roll back, pin the previous version. The provider import has to go too, because that subpath does not exist there.
