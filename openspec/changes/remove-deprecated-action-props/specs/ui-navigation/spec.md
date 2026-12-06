# Spec Delta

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
