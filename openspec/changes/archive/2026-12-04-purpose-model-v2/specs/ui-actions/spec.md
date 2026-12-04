# Spec Delta

## MODIFIED Requirements

### Requirement: Button purposes map to colour roles

`Button` and `Link asButton` SHALL map `save`, `confirm` and `proceed` to solid primary, `create` to soft secondary, `edit`, `retry`, `utility` and `toggle` to soft neutral, `delete` to soft error, `cancel`, `back` and `neutral` to the default tone, and `dismiss` to ghost. An explicit `emphasis`, `tone` or `variant` SHALL override the mapping.

#### Scenario: Create button

- **WHEN** `<Button purpose="create">Add</Button>` renders
- **THEN** it has the secondary tone and the soft variant

#### Scenario: Explicit tone wins

- **WHEN** `<Button purpose="create" tone="primary">` renders
- **THEN** it has the primary tone and the soft variant

#### Scenario: Retry is not an error

- **WHEN** `<Button purpose="retry">Retry</Button>` renders
- **THEN** it has the neutral tone and the soft variant

## ADDED Requirements

### Requirement: Emphasis sets how loud an action is

`Button`, `IconButton`, `ExpandToggle` and `Link asButton` SHALL accept `emphasis`. `high` SHALL render solid, `normal` soft and `low` with no fill and the purpose's ink as text, all in the tone the purpose chose. Without `emphasis`, the purpose's own variant SHALL apply.

#### Scenario: Low emphasis create

- **WHEN** `<Button purpose="create" emphasis="low">` renders
- **THEN** it has no background fill and its text is `--color-secondary-ink`

#### Scenario: High emphasis delete

- **WHEN** `<Button purpose="delete" emphasis="high">` renders in a confirmation dialog
- **THEN** it is a solid error button

### Requirement: Toggle purpose reports its pressed state

An action with `purpose="toggle"` SHALL render `aria-pressed` from its `pressed` prop, and SHALL show the soft variant when not pressed and the solid variant when pressed.

#### Scenario: Pressed toggle

- **WHEN** `<IconButton purpose="toggle" pressed icon={...} label="Show hidden" />` renders
- **THEN** the button has `aria-pressed="true"` and is solid neutral

### Requirement: IconButton has a default icon per purpose

`IconButton` SHALL make `icon` optional for `save`, `cancel`, `delete`, `create`, `edit`, `confirm`, `proceed`, `back`, `dismiss` and `retry`, and SHALL show that purpose's default icon when `icon` is not given. For `utility`, `toggle`, `neutral` and no purpose, `icon` SHALL stay required by the type.

#### Scenario: Retry without an icon

- **WHEN** `<IconButton purpose="retry" label="Retry" />` renders
- **THEN** it shows the refresh icon and its accessible name is "Retry"

#### Scenario: Explicit icon wins

- **WHEN** `<IconButton purpose="back" icon={<TbHome />} label="Home" />` renders
- **THEN** it shows the home icon

### Requirement: Tone and variant are deprecated on action components

`tone` and `variant` on `Button`, `IconButton`, `ExpandToggle` and `Link` SHALL keep their current behaviour and SHALL be marked deprecated in the published type declarations, naming `purpose` and `emphasis` as the replacement.

#### Scenario: Editor hint

- **WHEN** a consumer writes `<Button tone="neutral">` in a TypeScript editor
- **THEN** the `tone` prop shows as deprecated and the build still succeeds
