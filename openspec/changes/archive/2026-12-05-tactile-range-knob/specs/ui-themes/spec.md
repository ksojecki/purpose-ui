## ADDED Requirements

### Requirement: Tactile Range is a knob on a groove

In Tactile, Range SHALL draw a narrow recessed groove that holds the fill and a raised round knob that stands above it. In Default, Range SHALL keep daisyUI's shape. Keyboard and pointer behaviour SHALL stay those of the native range input.

#### Scenario: Tactile slider

- **WHEN** a Range with value 40 between 0 and 100 renders in a Tactile theme
- **THEN** the fill ends at the centre of the knob
- **AND** the knob is taller than the groove, raised, and its boundary reaches 3:1 against the page
- **AND** the groove looks recessed in light and dark

#### Scenario: Default slider

- **WHEN** the same Range renders in a Default theme
- **THEN** it keeps daisyUI's thumb-height fill and ring thumb

#### Scenario: Right-to-left

- **WHEN** a Range renders in a right-to-left context in Tactile
- **THEN** the fill grows from the right edge

### Requirement: The range-knob token switches the Range shape

Tactile SHALL set the `range-knob` theme token to `1`. An unset value or `0` SHALL give the Default Range shape, and the token SHALL accept per-scheme overrides.

#### Scenario: Override

- **WHEN** a Tactile config sets `overrides.light["range-knob"]` to `0`
- **THEN** the light scheme Range keeps the Default shape and the dark scheme keeps the knob
