# Design

## Context

`ACTION_PURPOSES` in `src/internal/purpose.ts` maps each purpose to `{ tone, variant }`, and `resolveButtonStyle` in `Button.tsx` resolves explicit props first. `IconButton`, `ExpandToggle` and `Link` reuse that resolver. `align-colour-roles` lands first and moves the ghost rule into the resolver.

## Goals / Non-Goals

**Goals:**

- Every common action has a purpose, so `tone` is never needed for colour.
- Weight can change without changing hue.

**Non-Goals:**

- Removing `tone` and `variant`. A later change does that, released as minor like every pre-1.0 change.
- Components with behaviour (print, download, share). Those are `add-intent-actions`.

## Decisions

- **`emphasis` instead of keeping `variant`.** `variant` names a daisyUI style (solid, soft, outline); `emphasis` names a level. The resolver maps `high` → solid, `normal` → soft, `low` → a new plain style: `btn-ghost` with the tone's ink as text colour. Outline has no emphasis level; it stays reachable through deprecated `variant`. Alternative considered: a fourth `outline` level. Rejected, because three levels are enough to rank actions and outline adds a fourth look without a meaning.
- **Resolution order:** `tone`/`variant` (deprecated) → `emphasis` → purpose → primary/solid. A deprecated override still wins so existing code keeps its look.
- **`toggle` needs `pressed`.** `pressed` is a prop on `Button`, `IconButton` and `Link asButton` (ignored by `Link`, since a link is not a toggle; the type forbids it there). `ToggleButton` in `add-intent-actions` wraps it with two icons.
- **Default icons through a typed map.** `PURPOSE_ICONS: Partial<Record<ActionPurpose, ReactElement>>` in `src/internal/purpose.ts` imports from `src/icons` (Tabler, already a dependency). `IconButtonProps` becomes a union: `icon` required unless `purpose` is in the default-icon set. A runtime fallback would be simpler to type but would let a blank button ship.
- **Deprecation with JSDoc `@deprecated`.** It shows in editors and in the generated props tables. No runtime warning, to keep test output clean.
- **Colour tokens.** The `low` style uses `--color-<role>-ink`, which every palette defines and which meets the text contrast target on base-100 and base-200. Hover uses `--color-<role>-soft`. Both work in light and dark schemes of every built-in and generated palette.

## Risks / Trade-offs

- [The union type for `icon` makes error messages longer] → Document both forms on the IconButton page.
- [Six more purposes make the list longer for agents] → The skill groups them by role, not alphabetically.
- [`low` emphasis on a pale accent could miss contrast] → It uses the ink token, which the generator already checks; the `theme-palette-review` skill covers the pair.

## Migration Plan

Ship as a minor release. web-projects moves to `purpose` and `emphasis` in the migration step of `intent-catalogue`. Rollback is reverting the release; nothing is removed.
