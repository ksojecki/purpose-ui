# Spec Delta

## MODIFIED Requirements

### Requirement: IconButton has a default icon per purpose

`IconButton` SHALL make `icon` optional for `save`, `cancel`, `delete`, `create`, `edit`, `confirm`, `proceed`, `back`, `dismiss` and `retry`, and SHALL show that purpose's icon from the app's icon set when `icon` is not given. For `utility`, `toggle`, `neutral` and no purpose, `icon` SHALL stay required by the type.

#### Scenario: Retry without an icon

- **WHEN** `<IconButton purpose="retry" label="Retry" />` renders
- **THEN** it shows the set's refresh icon and its accessible name is "Retry"

#### Scenario: Explicit icon wins

- **WHEN** `<IconButton purpose="back" icon={<TbHome />} label="Home" />` renders
- **THEN** it shows the home icon

### Requirement: Button shows an optional icon

`Button` SHALL accept an `icon`. An element SHALL render before the label. `true` SHALL render the icon of the button's `purpose` from the app's icon set, the same icon `IconButton` uses, mirrored in right-to-left text where that icon is. The icon SHALL be hidden from assistive technology, and a loading button SHALL show the spinner in its place.

#### Scenario: Default icon from purpose

- **WHEN** an app renders `<Button purpose="retry" icon>Try again</Button>`
- **THEN** the button shows the set's refresh icon before "Try again" and its accessible name is "Try again"

#### Scenario: Loading

- **WHEN** the same button has `isLoading`
- **THEN** the spinner replaces the icon and the button is disabled
