## ADDED Requirements

### Requirement: CI checks control geometry in a browser

CI SHALL load the built docs in Chromium and fail when a Switch, Radio, Checkbox, Range or SegmentedControl in the examples has a height, vertical padding or border that is not a whole CSS pixel, or a switch knob with unequal gaps, in any palette and in both styles.

#### Scenario: Half-pixel padding

- **WHEN** a change gives the switch knob 2.5px of padding
- **THEN** `pnpm test:geometry` lists each affected control with its palette, style and page and exits with an error
