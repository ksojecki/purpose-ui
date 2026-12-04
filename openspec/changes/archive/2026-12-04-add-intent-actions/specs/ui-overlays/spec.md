# Spec Delta

## ADDED Requirements

### Requirement: Dialog close controls use one look

`ModalWindow` SHALL render its close control as `CloseButton`, named by `closeLabel` (default "Close").

#### Scenario: Modal close

- **WHEN** a `ModalWindow` opens
- **THEN** its close control is a ghost icon button with a cross icon named "Close"
