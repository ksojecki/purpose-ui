# Design

## Context

`Alert`, `Spinner`, `Skeleton`, `ModalWindow`/`NativeDialog` and `Metric` exist. Every palette defines `--color-<role>-ink` meeting the text contrast target on base-100, base-200 and the role's soft colour. `Metric` currently colours values with `text-success` and friends, which are fill colours.

## Goals / Non-Goals

**Goals:**

- Replace the hand-built state patterns in web-projects with library components.
- Keep the library router-agnostic.

**Non-Goals:**

- A money input. `NumberInput` with a unit covers entry.
- A currency provider. `Amount` takes props; apps wrap it once if they want a default.

## Decisions

- **`UnsavedChangesGuard` takes a blocker, not a router.** The prop has react-router's `Blocker` shape (`state`, `proceed`, `reset`), declared locally as a structural type, so apps on react-router pass `useBlocker(when)` and others can build the object. Importing `useBlocker` would force a data router on every consumer.
- **`ConfirmDialog` builds on `NativeDialog`** and puts initial focus on cancel, the safe choice. `ConfirmDeletePanel` stays as the inline variant.
- **`Amount` locale lookup** reads `closest('[lang]')` from a ref after mount and formats with the browser locale for the first render. The first-render mismatch matters only for SSR; SSR apps pass `locale`. A context provider was the alternative; it adds one more provider for a prop that most apps set once in a wrapper.
- **Colours from ink tokens** (`--color-success-ink`, `--color-error-ink`, `--color-warning-ink`) for all status text in `Amount`, `Delta` and `Metric`. They follow every built-in and generated palette in light and dark.
- **`Delta` arithmetic:** percentage is `(value - previous) / |previous|`; with `previous` 0 it falls back to the absolute format. Formatting goes through `Intl.NumberFormat` with `signDisplay: 'never'`, since the arrow and the words carry the sign.

## Risks / Trade-offs

- [`Metric` text colour changes] → Called out in the changeset; ink is darker than fill in light schemes and lighter in dark ones.
- [Browsers ignore custom `beforeunload` text] → The guard does not offer a message prop for unload; only the in-app dialog has text.
