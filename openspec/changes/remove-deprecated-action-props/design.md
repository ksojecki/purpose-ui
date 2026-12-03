# Design

## Context

`purpose-model-v2` marked `tone` and `variant` deprecated and `add-intent-actions` deprecated the icon wrappers. Their requirements (`Tone and variant are deprecated on action components`, `Icon action wrappers are deprecated`, `Icon action wrappers follow their purpose`, `Text links use the primary link ink`) reach the main specs when those changes archive.

## Goals / Non-Goals

**Goals:**

- `purpose` and `emphasis` are the only way to style an action.

**Non-Goals:**

- Removing `tone` from components where it means something else (`Paragraph` `muted`, `Metric` status, `Field` hint and error).

## Decisions

- **Keep `ButtonTone` internal.** The resolver still needs a tone type; it moves to `src/internal/purpose.ts` and stops being exported from `actions`.
- **Spec bookkeeping at archive time.** Before archiving, add `REMOVED` entries for the four deprecation-era requirements named in Context and edit `Text links use the primary link ink` to drop its `tone` sentence, since they will then exist in the main specs. They cannot be listed now because `openspec validate` checks deltas against today's main specs.
- **Internal callers** (`ConsentBanner`, `FileDropContent` and any other `tone=` inside `src/`) move to purposes in the same change, found with a search for `tone=` and `variant=` on action components.

## Risks / Trade-offs

- [Consumers outside web-projects break on upgrade] → The changeset lists each removal and its replacement; the docs keep a migration table for one release.
- [A real need for a colour no purpose covers] → Add a purpose in a new change rather than restoring `tone`.

## Migration Plan

Apply only after web-projects runs on the release from `intent-catalogue` with no `tone=` or `variant=` on actions (`pnpm run check:ui` clean).
