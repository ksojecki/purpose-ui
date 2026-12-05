## ADDED Requirements

### Requirement: SegmentedControl corners are concentric

Each SegmentedControl option SHALL use the track's corner radius minus the 3px that separate it from the track's outer edge (1px border and 2px padding), and never less than 0.

#### Scenario: Budget palette

- **WHEN** a SegmentedControl renders with `--radius-field` of 0.5rem
- **THEN** the selected option's corner radius is 5px
