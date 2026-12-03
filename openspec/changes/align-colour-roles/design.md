# Design

## Context

`src/internal/purpose.ts` holds `ACTION_PURPOSES`. `IconButton` already accepts `purpose` and resolves it through `resolveButtonStyle`. `IconActionButtons.tsx` ignores that path and sets `tone` and `variant` defaults per wrapper, including the ghost special case.

## Goals / Non-Goals

**Goals:**

- One source for the purpose → tone and variant mapping.
- Publish the role rules where agents read them.

**Non-Goals:**

- New purposes, `emphasis` or deprecating `tone`. Those land in `purpose-model-v2`.

## Decisions

- Wrappers pass `purpose` to `IconButton` and forward `tone` and `variant` only when the caller sets them. Keeping the defaults in the wrapper was the alternative; it is what drifted.
- The ghost special case (`variant` solid when `tone="ghost"`) moves into `resolveButtonStyle`, so it applies to every action component, not only the wrappers.
- The mapping test iterates over `Object.keys(ACTION_PURPOSES)`, so a new purpose is covered without editing the test.
- The role table lives once in the Theming guide; the skill carries a short copy because it ships in the package and agents read it offline.

## Risks / Trade-offs

- [`NewButton` changes colour for existing consumers] → Minor changeset names the change; pass `tone="primary"` to keep the old look.
- [Two copies of the role table drift] → The skill copy links to the guide; the guide is the longer version.
