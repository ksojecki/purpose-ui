## Context

The build emits one entry per subpath plus shared chunks. Only the `Link` and `NavMenu` chunks and `layout/index.js` import `react-router`. `layout`, `navigation` and `overlays` import those, so every component in them pulls `react-router` into the consumer's module graph, including ones that render no link (for example `ModalWindow`, `Page`).

## Goals / Non-Goals

**Goals:** let apps that use no router subpath skip `react-router` without warnings; document the subpaths that need it.

**Non-Goals:** splitting `overlays` or `layout` so that their router-free components work without `react-router`. That needs new subpaths or a different chunk layout and is a separate change.

## Decisions

- **`peerDependenciesMeta.optional`, not removal.** Keeping `react-router` in `peerDependencies` with the range keeps package managers checking the version when it is installed. Removing it would let an app install `react-router` 7 silently.
- **Document by subpath, not by component.** A bundler resolves every static import in an entry file, so importing `ModalWindow` from `overlays` still fails without `react-router` (checked with Vite 7: `"Link" is not exported by "__vite-optional-peer-dep:react-router..."`). Listing components alone would mislead.

## Risks / Trade-offs

- [An app imports a router subpath without installing `react-router`] → The build fails with an unresolved import instead of an install warning. The docs name the three subpaths, and the error names `react-router`.
