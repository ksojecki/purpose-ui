# Spec Delta

## MODIFIED Requirements

### Requirement: A missing provider is an error

A component that has to draw an icon from the set SHALL throw when neither `PurposeUIProvider` nor `IconProvider` is above it. The message SHALL name `PurposeUIProvider` and the `tabler-icons` subpath. A component that draws no such icon SHALL render without a provider.

#### Scenario: Built-in icon without a provider

- **WHEN** an app renders `SearchInput` without a provider
- **THEN** rendering throws an error that names `PurposeUIProvider` and `@ksojecki/purpose-ui/tabler-icons`

#### Scenario: No built-in icon

- **WHEN** an app renders `<Button>Save</Button>` without a provider
- **THEN** the button renders
