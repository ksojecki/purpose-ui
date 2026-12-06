# Design

## Context

`purpose-model-v2` marked `tone` and `variant` deprecated and `add-intent-actions` deprecated the icon wrappers. Their requirements (`Tone and variant are deprecated on action components`, `Icon action wrappers are deprecated`, `Icon action wrappers follow their purpose`, `Text links use the primary link ink`) reach the main specs when those changes archive.

## Goals / Non-Goals

**Goals:**

- `purpose` and `emphasis` are the only way to style an action.
- `emphasis` is the only way to set how loud an `Alert` is.

**Non-Goals:**

- Removing `tone` from components where it means something else (`Paragraph` `muted`, `Metric` status, `Field` hint and error).

## Decisions

- **Keep `ButtonTone` internal.** The resolver still needs a tone type. It moves to `src/internal/buttonStyle.ts`, which `actions/index.ts` does not re-export, because `src/internal/purpose.ts` is re-exported whole.
- **An internal button primitive for library controls.** Some controls draw a look no purpose and emphasis gives: the outline buttons in `ConsentBanner`, `ConsentSettings`, `SideNav` and `FileDropContent`, and the selected and unselected options in `FilterGroup` and `SegmentedControl`. They render `StyledButton` from `src/internal/`, which takes a tone and a look and keeps today's markup and classes. `Button` resolves `purpose` and `emphasis` and renders the same primitive, so nothing changes on screen. Callers with an exact purpose match (a ghost button is `dismiss`, a solid neutral one is `utility` with `emphasis="high"`) move to the public props instead.
- **`triggerTone` goes with `tone`.** `Dropdown` and `Popover` typed it as `ButtonTone`, so it cannot stay once that type is internal. Every caller passes `ghost` or `default`, which `triggerPurpose` `dismiss` and `neutral` cover.
- **Spec bookkeeping at archive time.** Before archiving, add `REMOVED` entries for the four deprecation-era requirements named in Context and edit `Text links use the primary link ink` to drop its `tone` sentence, since they will then exist in the main specs. They cannot be listed now because `openspec validate` checks deltas against today's main specs.
- **Alert drops `variant` with the actions.** It went deprecated in the same model change, and `emphasis` covers both values, so one breaking release removes all of them.
- **Internal callers** (`ConsentBanner`, `FileDropContent` and any other `tone=` inside `src/`) move to purposes in the same change, found with a search for `tone=` and `variant=` on action components.

## Risks / Trade-offs

- [Consumers outside web-projects break on upgrade] → The changeset lists each removal and its replacement; the docs keep a migration table for one release.
- [A real need for a colour no purpose covers] → Add a purpose in a new change rather than restoring `tone`.

## Migration Plan

Apply only after web-projects runs on the release from `intent-catalogue` with no `tone=` or `variant=` on actions or `Alert` (`pnpm run check:ui` clean).
