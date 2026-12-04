# Spec Delta

## ADDED Requirements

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
