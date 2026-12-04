# Proposal

## Why

The same intent renders in two colours. `ACTION_PURPOSES.create` and the `ui-colour-roles` spec make create a soft secondary button, but `NewButton` hard-codes the primary tone. `EditButton` and `DeleteButton` repeat their tones by hand too, so the next change to `ACTION_PURPOSES` would drift again. The role rules sit in a spec that agents never read, and consumers pick tones by hand (43 `tone=` props across web-projects, some against the spec).

## What Changes

- `NewButton`, `EditButton` and `DeleteButton` take their colour from `purpose` (`create`, `edit`, `delete`) instead of a hard-coded tone. `NewButton` becomes soft secondary, as the spec already says.
- A test renders every `ActionPurpose` through `Button`, `IconButton` and `Link asButton` and checks the result against the purpose mapping.
- The colour role table (what primary, secondary, accent, neutral, default and the status colours mean, and the one-solid-primary-per-region rule) goes into `skills/purpose-ui/SKILL.md` and the Theming guide.
- Public API: no signature changes. `NewButton` changes colour when no `tone` is passed. Release: **minor**, because `NewButton` changes colour; the package is pre-1.0, so behaviour changes ship as minor.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-actions`: icon action wrappers follow the purpose mapping.
- `ui-colour-roles`: one solid primary action per region is a documented rule, and the role table is published for consumers.

## Impact

- `src/actions/IconActionButtons.tsx` and its spec file, a new purpose mapping test in `src/actions/`.
- `skills/purpose-ui/SKILL.md`, the Theming guide in `docs/`, the `NewButton` docs example.
- Consumers that rely on `NewButton` being primary see a soft secondary button. web-projects has no `NewButton` use today.
