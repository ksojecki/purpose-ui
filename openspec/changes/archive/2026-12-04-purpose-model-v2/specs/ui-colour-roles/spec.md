# Spec Delta

## ADDED Requirements

### Requirement: New action purposes take documented roles

`proceed` SHALL use primary like `save`. `retry`, `utility` and `toggle` SHALL use neutral like `edit`. `back` SHALL use the default tone like `cancel`, and `dismiss` SHALL be ghost. No action purpose except `delete` SHALL use a status colour.

#### Scenario: Retry beside an error

- **WHEN** an error `Alert` holds `<Button purpose="retry">`
- **THEN** the button is soft neutral, not error

#### Scenario: Proceed in a wizard

- **WHEN** a wizard footer shows `back` and `proceed` buttons
- **THEN** proceed is solid primary and back uses the default tone
