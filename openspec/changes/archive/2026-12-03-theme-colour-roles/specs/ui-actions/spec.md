# Spec Delta

## ADDED Requirements

### Requirement: Button purposes map to colour roles

`Button` and `Link asButton` SHALL map `save` and `confirm` to solid primary, `create` to soft secondary, `edit` to soft neutral, `delete` to soft error, and `cancel` and `neutral` to the default tone. An explicit `tone` or `variant` SHALL override the mapping.

#### Scenario: Create button

- **WHEN** `<Button purpose="create">Add</Button>` renders
- **THEN** it has the secondary tone and the soft variant

#### Scenario: Explicit tone wins

- **WHEN** `<Button purpose="create" tone="primary">` renders
- **THEN** it has the primary tone and the soft variant

### Requirement: Button has an accent tone

`ButtonTone` SHALL include `accent`, rendered with `--color-accent` and `--color-accent-content` in the solid variant and with `--color-accent-soft` and `--color-accent-ink` in the soft variant.

#### Scenario: Soft accent

- **WHEN** `<Button tone="accent" variant="soft">` renders
- **THEN** its background is `--color-accent-soft` and its text is `--color-accent-ink`
