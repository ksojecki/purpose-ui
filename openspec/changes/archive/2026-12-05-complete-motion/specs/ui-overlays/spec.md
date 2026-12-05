## ADDED Requirements

### Requirement: Drawer slides out and follows the reading direction

`Drawer` SHALL slide its panel back to its edge when it closes and fade its backdrop in and out. `start` SHALL be the right edge in a right-to-left page. Neither SHALL animate when the user prefers reduced motion.

#### Scenario: Slide out

- **WHEN** `open` changes to false in a browser that transitions `overlay`
- **THEN** the panel slides back to its edge before the dialog leaves the top layer

#### Scenario: Right-to-left page

- **WHEN** a drawer with `side="start"` opens in a page with `dir="rtl"`
- **THEN** it slides in from the right edge
