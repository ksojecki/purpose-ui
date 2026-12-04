# ui-actions Specification

## Purpose

Defines the button components in the `@ksojecki/purpose-ui/actions` export group.

## Requirements

### Requirement: ExpandToggle reports and changes an expanded state

`ExpandToggle` SHALL render a `type="button"` button with `aria-expanded` equal to `expanded` and `aria-controls` equal to `controls` when it is set. Activating it SHALL call `onExpandedChange(!expanded)`. It SHALL show a chevron that turns 180° when expanded and does not animate when the user prefers reduced motion.

#### Scenario: Expand

- **WHEN** a collapsed toggle is activated
- **THEN** `onExpandedChange` is called with `true`

#### Scenario: Controlled region

- **WHEN** `controls` is `filters`
- **THEN** the button has `aria-controls="filters"`

### Requirement: ExpandToggle is named by its label

Without `showLabel`, the toggle SHALL be an icon-only button named by `label`, with `label` as its tooltip. With `showLabel`, it SHALL show `label` as text before the chevron.

#### Scenario: Icon-only

- **WHEN** `label` is "Optional filters" and `showLabel` is not set
- **THEN** the button's accessible name is "Optional filters" and it shows no text

#### Scenario: Visible label

- **WHEN** `showLabel` is set
- **THEN** the button shows "Optional filters" as text

### Requirement: CopyButton copies a value

`CopyButton` SHALL render an icon-only button named by `label` that, when activated, writes `value` to the clipboard with `navigator.clipboard.writeText` and calls `onCopyResult` with `copied` or `failed`.

#### Scenario: Successful copy

- **WHEN** the user activates a `CopyButton` with `value` "https://example.com/share/42"
- **THEN** the clipboard receives "https://example.com/share/42" and `onCopyResult` is called with "copied"

#### Scenario: Clipboard unavailable or rejected

- **WHEN** `navigator.clipboard` is missing or `writeText` rejects
- **THEN** `onCopyResult` is called with "failed" and nothing throws

### Requirement: CopyButton confirms the result

After a copy, `CopyButton` SHALL announce `copiedLabel` or `failedLabel` in a polite `role="status"` region, SHALL show a check icon on success and a cross icon on failure, and SHALL return to its idle state after two seconds. Its accessible name SHALL stay `label`.

#### Scenario: Confirmation resets

- **WHEN** a copy succeeds
- **THEN** the status region reads "Copied", and two seconds later it is empty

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

### Requirement: Button has an accent tone

`ButtonTone` SHALL include `accent`, rendered with `--color-accent` and `--color-accent-content` in the solid variant and with `--color-accent-soft` and `--color-accent-ink` in the soft variant.

#### Scenario: Soft accent

- **WHEN** `<Button tone="accent" variant="soft">` renders
- **THEN** its background is `--color-accent-soft` and its text is `--color-accent-ink`

### Requirement: FloatingActionButton is a fixed icon action

`FloatingActionButton` SHALL render a `type="button"` button with an `icon` and a required `label` used as its accessible name. It SHALL be fixed to the corner named by `placement` (default bottom end), colored by `purpose`, and SHALL call `onClick` when activated.

#### Scenario: Accessible name

- **WHEN** it has `label="New message"`
- **THEN** a button named "New message" is in the document

#### Scenario: Activation by keyboard

- **WHEN** the button has focus and the user presses Enter or Space
- **THEN** `onClick` is called once

### Requirement: Icon action wrappers follow their purpose

`NewButton`, `EditButton` and `DeleteButton` SHALL render the same tone and variant as `IconButton` with `purpose` `create`, `edit` and `delete`. An explicit `tone` or `variant` SHALL still override it.

#### Scenario: New button

- **WHEN** `<NewButton label="New invoice" />` renders
- **THEN** it has the secondary tone and the soft variant

#### Scenario: Same colour as the purpose

- **WHEN** `<EditButton label="Edit" />` and `<IconButton purpose="edit" icon={...} label="Edit" />` render
- **THEN** both have the neutral tone and the soft variant

### Requirement: Every action purpose renders the same on every action component

For each `ActionPurpose`, `Button`, `IconButton` and `Link asButton` SHALL render the same tone and variant.

#### Scenario: Save on a link

- **WHEN** `<Link asButton purpose="save" to="/x">` and `<Button purpose="save">` render
- **THEN** both are solid primary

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
