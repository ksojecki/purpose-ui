## ADDED Requirements

### Requirement: Alert defaults to the soft variant

`Alert` SHALL render the soft variant when `variant` is not given: the role's soft tint as background, base content as text, the role's ink on the icon and a thin border in the role colour. `variant="solid"` SHALL render the role's solid fill with its content colour.

#### Scenario: No variant

- **WHEN** an app renders `<Alert purpose="error">Could not save.</Alert>`
- **THEN** the alert has the error soft tint as background and its text reaches 4.5:1 on it

#### Scenario: Solid on request

- **WHEN** an app renders `<Alert purpose="error" variant="solid">`
- **THEN** the alert has the solid error fill and error content text
