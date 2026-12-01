## Why

`react-router` is a required peer of `@ksojecki/purpose-ui`, and the install docs tell every app to add it. An app that uses only forms, actions and feedback builds and runs without it, so the required peer forces an unused dependency (npm and pnpm install it automatically, or pnpm warns when auto-install is off).

## What Changes

- Mark `react-router` optional with `peerDependenciesMeta` in `package.json`. The version range (`^8.4.0`) stays.
- README, Get started and the shipped `purpose-ui` agent skill drop `react-router` from the base install command and say to install it when importing from `layout`, `navigation` or `overlays`.
- Name the components that need a router at runtime: `Link`, `MenuNavLink`, `Navbar`, `Footer` (when given links), `PublicLayout`, `ConsentBanner`, `ConsentSettings`.
- Public API: no export or prop changes. Semver: minor. npm and pnpm stop auto-installing `react-router`, so an app that imports a router subpath without listing `react-router` itself must add it; the changeset says so.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-release`: adds a requirement on which peers the published package declares as required and which as optional.

## Impact

- `ksojecki/purpose-ui`: `package.json` (`peerDependenciesMeta`), `README.md`, `docs/src/content/guides/getting-started.mdx`, `skills/purpose-ui/SKILL.md`, changeset (minor, with an upgrade note).
- Consumers: apps that list `react-router` in their own dependencies see no change. Apps that relied on auto-installed peers and import `layout`, `navigation` or `overlays` must add it. Apps that use only the router-free subpaths can remove it.
