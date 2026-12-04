# Proposal

## Why

The usage skill lists components by export group. An agent starts from an intent ("let the user print this", "show that loading failed"), not from a group, so it has to read every group to find the component, and it can still fall back to `tone`. Nothing in the package answers "which component do I use to…" in a form a tool can read, and web-projects' `check:ui` does not catch hand-picked tones or raw role colour classes.

## What Changes

- Add an "I want to…" table at the top of `skills/purpose-ui/SKILL.md`, mapping each intent to a component and props. A docs test fails when the table names something the package does not export, or when an exported intent component is missing from it.
- Ship `catalog.json` in the package: every exported component with its group, intents, accepted purposes and required props, generated at build time from the same source as the docs props tables.
- Add `purpose-ui-skills catalog [--intent <text>]` to print the catalogue or the entries that match an intent.
- Public API grows (a new file export and a new CLI subcommand). Release: **minor**.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-docs`: the intent table in the usage skill, its coverage test, `catalog.json` and the `catalog` subcommand.

## Impact

- `skills/purpose-ui/SKILL.md`, `docs/src/app/skills.spec.ts`, a catalogue build script in `scripts/`, `package.json` `exports` and `files`, `src/internal/agent-skills/cli.ts`.
- `scripts/packedBinsSmoke.mjs` runs the new subcommand from the packed tarball.
- The web-projects side (a `check:ui` rule for `tone=`, `variant=` and raw role classes, and migrating the apps) is a separate change in web-projects, or in the `ksojecki` store when that store is registered. It follows the release of this change.
- Applies after `add-intent-inputs-and-chrome`, so the table covers every intent component.
