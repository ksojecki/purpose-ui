## MODIFIED Requirements

### Requirement: FileInput is labelled and keyboard operable

The file input SHALL stay a native file input that takes its accessible name from `label` or `aria-label` and its description from `requirements`, `hint` and `error`, as other form controls do. It SHALL be reachable with Tab, SHALL show a visible focus ring around the whole area while focused, and Enter or Space SHALL open the file picker. The decorative icon and prompt SHALL be hidden from assistive technology, and a change in the selection SHALL be announced.

#### Scenario: Screen reader name

- **WHEN** `FileInput` is rendered with `label="Statement"` and `hint="CSV up to 5 MB."`
- **THEN** the file input is announced as "Statement" with the description "CSV up to 5 MB."

#### Scenario: Requirements inside the zone

- **WHEN** `FileInput` is rendered with `label="Profile photo"` and `requirements="JPEG, PNG or WebP up to 5 MB."`
- **THEN** the requirements text renders inside the drop zone and is included in the input's `aria-describedby` while no file is selected

#### Scenario: Keyboard

- **WHEN** the user tabs to the control and presses Enter
- **THEN** the focus ring surrounds the area and the file picker opens
