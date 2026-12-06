# Spec Delta

## MODIFIED Requirements

### Requirement: Text links use the primary link ink

`Link` without `asButton` SHALL render its text in `--color-primary-ink` whatever `purpose` it receives.

#### Scenario: Plain link

- **WHEN** `<Link to="/transactions">All transactions</Link>` renders on base-100
- **THEN** its text colour is `--color-primary-ink`

## ADDED Requirements

### Requirement: Link has no tone

`Link` SHALL NOT accept `tone`. Text links SHALL use the primary link ink, and `Link asButton` SHALL take its colour from `purpose` and `emphasis`.

#### Scenario: Tone is rejected

- **WHEN** a consumer writes `<Link tone="primary" to="/">`
- **THEN** TypeScript reports that `tone` does not exist on the props

### Requirement: Dropdown trigger has no tone

`Dropdown` SHALL NOT accept `triggerTone`. The trigger's colour SHALL come from `triggerPurpose`, which defaults to `neutral`.

#### Scenario: Ghost trigger

- **WHEN** an app renders `<Dropdown trigger="Menu" triggerPurpose="dismiss">`
- **THEN** the trigger has the ghost style

#### Scenario: Trigger tone is rejected

- **WHEN** a consumer writes `<Dropdown trigger="Menu" triggerTone="ghost">`
- **THEN** TypeScript reports that `triggerTone` does not exist on the props
