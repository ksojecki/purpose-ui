## ADDED Requirements

### Requirement: Switch knob is centred

The Switch knob SHALL have the same gap above and below it after the browser snaps it to device pixels, at every Switch size, in every palette and in both styles. In Tactile, the knob's shading and the track's recess SHALL be even from top to bottom, with no darker lower part.

#### Scenario: Small switch

- **WHEN** a Switch renders at `toggle-sm` with a 20px track
- **THEN** its padding is a whole number of pixels and the gaps above and below the knob are equal
