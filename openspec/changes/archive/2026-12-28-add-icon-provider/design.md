# Design

## Context

See proposal.md for the motivation. `src/internal/routerAdapter.tsx` and the `react-router` subpath already separate an optional library from the components, and this change follows them. The build writes one file per module, and `scripts/treeShaking.mjs` checks what a single import pulls into an app.

## Goals / Non-Goals

**Goals:**

- No component imports an icon library.
- An app on `tablerIcons` looks the same as before.

**Non-Goals:**

- Ready-made sets for other libraries, or a filled Tabler set. 14 of the 35 icons have no filled version.
- Loading icons by name at runtime, or an exported `Icon` component.
- Stroke width or size settings on the provider.

## Decisions

### The provider is required and components have no fallback

An internal `Icon` component reads the set from context and throws when there is none. `IconButton` and similar controls would otherwise render empty, which is harder to notice than an error.

Alternative: each component keeps its Tabler icon as a fallback. This breaks nobody, but `react-icons` stays a dependency and replaced icons still ship.

### The set is complete, not partial

`IconSet` is `Record<IconName, IconComponent>`, so a missing icon is a type error. Apps change single icons with `{ ...tablerIcons, close: MyClose }`.

### Names describe the shape

`alertCircle`, `alertTriangle`, `arrowDown`, `arrowDownRight`, `arrowLeft`, `arrowRight`, `arrowUp`, `arrowUpRight`, `check`, `checkCircle`, `chevronDown`, `chevronLeft`, `chevronRight`, `close`, `copy`, `dashedCircle`, `dots`, `download`, `exportFile`, `externalLink`, `eye`, `eyeOff`, `file`, `infoCircle`, `menu`, `minus`, `pencil`, `plus`, `refresh`, `save`, `search`, `sort`, `trash`, `upload`, `user`.

Each name matches one Tabler icon used today. Names per use (`dismissToast`, `clearSearch`) would make a set several times longer. `purposeIcons.tsx` keeps the map from purposes to icons and stores names instead of components.

### Two subpaths

`icons` exports `IconProvider`, `IconSet`, `IconName` and `IconComponent`. `tabler-icons` exports `tablerIcons`. If both were in `icons`, an app with its own set would still need `react-icons` to build.

The re-export of all Tabler icons goes away for the same reason. Apps that use them import from `react-icons/tb`.

### `Icon` sets the size

`react-icons` draws at `1em`, while Lucide and `@tabler/icons-react` default to 24px. `Icon` passes `width="1em"` and `height="1em"`; size classes still win over these attributes. `Icon` also sets `aria-hidden="true"`, since every built-in icon is decorative.

`IconComponent` is a component type whose props are `className`, `width`, `height` and `aria-hidden`. It does not use a type from `react-icons`.

### Tests render through one wrapper

`src/internal/renderWithIcons.tsx` exports a `render` that wraps the tree in `IconProvider` with `tablerIcons`. Specs that draw built-in icons import it in place of Testing Library's `render`. Production code never imports this file, so the build leaves it out.

## Risks / Trade-offs

- [An app upgrades without the provider and crashes at runtime] → The error says what to add. The changeset opens with the migration steps.
- [An error state is the only place an app draws a built-in icon, so the crash shows up late] → The docs tell apps to put the provider at the root, above error boundaries.
- [An app on `tablerIcons` that uses few components ships up to 1.2 KB more gzipped] → Accepted. It can build a smaller bundle only with its own set.
- [A new icon in a later release breaks the types of custom sets] → Treat a new `IconName` as a breaking change and list it in the changeset.
- [Icons from another library look heavier or off-centre in small controls] → The Icons guide asks for icons on a square 24-unit grid. The library does not correct this.

## Migration Plan

1. Install `react-icons` and wrap the app root in `<IconProvider icons={tablerIcons}>`, or pass a custom set.
2. Change icon imports from `@ksojecki/purpose-ui/icons` to `react-icons/tb`, and `IconType` to `react-icons`.

To roll back, an app pins the previous version.
