# Spec Delta

## ADDED Requirements

### Requirement: Popover trigger has no tone

`Popover` SHALL NOT accept `triggerTone`. The trigger's colour SHALL come from `triggerPurpose`, which defaults to `neutral`.

#### Scenario: Ghost trigger

- **WHEN** an app renders `<Popover trigger="Help" triggerPurpose="dismiss">`
- **THEN** the trigger has the ghost style

#### Scenario: Trigger tone is rejected

- **WHEN** a consumer writes `<Popover trigger="Help" triggerTone="ghost">`
- **THEN** TypeScript reports that `triggerTone` does not exist on the props
