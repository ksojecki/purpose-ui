## ADDED Requirements

### Requirement: DescriptionList pairs terms with descriptions

`DescriptionList` SHALL render a `<dl>` with one `<dt>` and one `<dd>` per entry in `items`, in order, each pair wrapped in a `<div>`. Native props such as `aria-label` and `className` SHALL go to the `<dl>`.

#### Scenario: Terms and descriptions

- **WHEN** `items` has "Timetables" with "GTFS feeds" and "Addresses" with "OpenStreetMap"
- **THEN** the list has the terms "Timetables" and "Addresses", each followed by its description

### Requirement: DescriptionList layouts

`layout="columns"`, the default, SHALL show terms in a column beside their descriptions from the `sm` breakpoint and stack them below it. `layout="stacked"` SHALL always show each description under its term.

#### Scenario: Stacked layout

- **WHEN** `layout` is "stacked"
- **THEN** the `<dl>` has no column template
