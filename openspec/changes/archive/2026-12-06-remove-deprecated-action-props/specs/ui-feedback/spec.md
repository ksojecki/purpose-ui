# Spec Delta

## MODIFIED Requirements

### Requirement: Alert loudness is set by emphasis

`Alert` SHALL accept `emphasis`: `high` renders the solid variant (the role's fill with its content colour) and `normal` renders the soft variant (the role's soft tint, base content text and a decorative border in the role colour). `Alert` SHALL NOT accept `variant`.

#### Scenario: High emphasis

- **WHEN** an app renders `<Alert emphasis="high" purpose="warning">`
- **THEN** its background is `--color-warning` and its text is `--color-warning-content`, with no soft tint or role border

#### Scenario: Deprecated variant

- **WHEN** a consumer writes `<Alert purpose="error" variant="solid">`
- **THEN** TypeScript reports that `variant` does not exist on the props

### Requirement: Inline Alert defaults to normal emphasis

`Alert` SHALL render the soft variant when `emphasis` is not given, and its text SHALL reach 4.5:1 on the soft tint in every built-in palette, light and dark.

#### Scenario: No emphasis

- **WHEN** an app renders `<Alert purpose="error">Could not load the list.</Alert>`
- **THEN** the alert has the error soft tint as background and its text reaches 4.5:1 on it
