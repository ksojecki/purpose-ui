# Spec Delta

## ADDED Requirements

### Requirement: PeriodNavigator steps between periods

`PeriodNavigator` SHALL render a previous button, the current `label` and a next button. The buttons SHALL be named by `previousLabel` and `nextLabel`, call `onPrevious` and `onNext`, and be disabled by `previousDisabled` and `nextDisabled`. The label SHALL be in a polite live region so a screen reader hears the new period.

#### Scenario: Next month

- **WHEN** the label is "March 2026" and the user activates the next button
- **THEN** `onNext` is called, and when the label becomes "April 2026" it is announced

#### Scenario: Last period

- **WHEN** `nextDisabled` is true
- **THEN** the next button is disabled

### Requirement: SkipLink jumps to the main content

`SkipLink` SHALL render a link to `#<targetId>` (default `main`) with text `label` (default "Skip to content"). It SHALL be visually hidden until it receives focus and SHALL be the first focusable element when placed first in the layout. `PublicLayout` SHALL render one.

#### Scenario: Keyboard user

- **WHEN** the user presses Tab once on a page with `PublicLayout`
- **THEN** the skip link is visible and focused, and Enter moves focus to the main region

### Requirement: ExternalLink opens another site safely

`ExternalLink` SHALL render an anchor with `target="_blank"` and `rel="noopener noreferrer"`, a new-tab icon after its text, and visually hidden text `newTabLabel` (default "opens in a new tab") in its accessible name. It SHALL use the primary link ink.

#### Scenario: Accessible name

- **WHEN** `<ExternalLink href="https://example.com">Docs</ExternalLink>` renders
- **THEN** its accessible name is "Docs opens in a new tab"
