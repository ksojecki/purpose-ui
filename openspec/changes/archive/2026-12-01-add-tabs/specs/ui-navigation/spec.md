## ADDED Requirements

### Requirement: Tabs switch between panels

`Tabs` SHALL render a tab list named by `label` with one tab per entry in `items`, and one tab panel per entry labelled by its tab. The tab whose `id` equals `value` SHALL have `aria-selected="true"`, and only its panel SHALL be visible; the other panels SHALL stay mounted and `hidden`. Activating a tab SHALL call `onValueChange` with its `id`. A tab with `disabled` SHALL not be selectable.

#### Scenario: Named tab list

- **WHEN** `label` is "Report" and there are three items
- **THEN** a tab list named "Report" has three tabs and the selected tab's panel is visible

#### Scenario: Select with a click

- **WHEN** the user clicks the "Categories" tab
- **THEN** `onValueChange` receives that tab's `id`

#### Scenario: Hidden panels stay mounted

- **WHEN** `value` changes from the first tab to the second
- **THEN** the first panel is still in the document with `hidden`

### Requirement: Tabs follow the tabs keyboard pattern

Only the selected tab SHALL be in the Tab order. ArrowRight and ArrowLeft SHALL move focus to the next or previous enabled tab, wrapping at the ends, and select it. Home and End SHALL move focus to the first or last enabled tab and select it.

#### Scenario: Arrow keys wrap and skip disabled tabs

- **WHEN** the last tab is selected and the first tab is disabled
- **AND** the user presses ArrowRight on the selected tab
- **THEN** `onValueChange` receives the second tab's `id` and that tab has focus

#### Scenario: One tab in the Tab order

- **WHEN** the second tab is selected
- **THEN** it has `tabIndex` 0 and the other tabs have `tabIndex` -1
