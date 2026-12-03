# Spec Delta

## MODIFIED Requirements

### Requirement: Button purposes map to colour roles

`Button` and `Link asButton` SHALL map `save`, `confirm` and `proceed` to solid primary, `create` to soft secondary, `edit`, `retry`, `utility` and `toggle` to soft neutral, `delete` to soft error, `cancel`, `back` and `neutral` to the default tone, and `dismiss` to ghost. An explicit `emphasis` SHALL override the purpose's variant. Without `purpose`, an action SHALL be solid primary.

#### Scenario: Create button

- **WHEN** `<Button purpose="create">Add</Button>` renders
- **THEN** it has the secondary tone and the soft variant

#### Scenario: Explicit tone wins

- **WHEN** `<Button purpose="create" emphasis="high">` renders, which replaced `tone` as the override
- **THEN** it has the secondary tone and the solid variant

#### Scenario: Retry is not an error

- **WHEN** `<Button purpose="retry">Retry</Button>` renders
- **THEN** it has the neutral tone and the soft variant

#### Scenario: Tone is rejected

- **WHEN** a consumer writes `<Button tone="primary">`
- **THEN** TypeScript reports that `tone` does not exist on the props

## REMOVED Requirements

### Requirement: Button has an accent tone

**Reason**: Colour comes from purpose only. Accent marks checked, current and highlighted states, which components set themselves.
**Migration**: Use the purpose that matches the action. For a featured label, use `Badge purpose="highlight"`.
