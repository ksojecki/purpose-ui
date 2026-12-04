# Spec Delta

## ADDED Requirements

### Requirement: Usage skill maps intents to components

`skills/purpose-ui/SKILL.md` SHALL start its guidance with an `## I want to` table whose rows name an intent and the component, with its purpose when it needs one, that serves it. It SHALL cover at least saving, cancelling, deleting, creating, editing, confirming, going forward, going back, closing, retrying, refreshing, printing, downloading, exporting, sharing, copying, toggling, searching, showing a failed load, showing loading, asking for confirmation and guarding unsaved changes.

#### Scenario: Print

- **WHEN** an agent looks up "print" in the table
- **THEN** the row names `PrintButton` from `@ksojecki/purpose-ui/actions`

### Requirement: Intent table stays in step with the exports

A docs test SHALL fail when an `## I want to` row names a component the package does not export, or a purpose the component does not accept.

#### Scenario: Renamed component

- **WHEN** a row names `PrintAction` and the package exports `PrintButton`
- **THEN** `pnpm docs:test` fails and names the row

### Requirement: Package ships a component catalogue

The package SHALL export `@ksojecki/purpose-ui/catalog.json`, listing every exported component with its export group, intents, accepted purposes and required props. It SHALL be generated during `pnpm build` from the component sources and SHALL match the published declarations.

#### Scenario: Consumer reads the catalogue

- **WHEN** a consumer imports `@ksojecki/purpose-ui/catalog.json`
- **THEN** it finds an entry for `RetryButton` with group `actions` and intent `retry`

### Requirement: CLI prints catalogue entries

`purpose-ui-skills catalog` SHALL print the catalogue as JSON. With `--intent <text>` it SHALL print only entries whose intents contain the text, case-insensitive, and SHALL exit with status 1 when none match.

#### Scenario: Find by intent

- **WHEN** a user runs `purpose-ui-skills catalog --intent back`
- **THEN** the output lists `BackButton` and `BackLink` and the exit status is 0

#### Scenario: No match

- **WHEN** a user runs `purpose-ui-skills catalog --intent teleport`
- **THEN** nothing is printed to stdout and the exit status is 1
