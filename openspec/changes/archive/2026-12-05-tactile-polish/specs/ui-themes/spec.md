## ADDED Requirements

### Requirement: Overlays carry a short top sheen

Floating surfaces SHALL draw a 1px highlight on their top edge and a sheen that fades out within the top 2.5rem, at under half the strength of `--surface-highlight`. Below that the surface SHALL be flat.

#### Scenario: Long menu in dark Tactile

- **WHEN** a Dropdown with a long menu opens in a dark Tactile theme
- **THEN** the lower part of the panel has the same colour as the upper part below the first 2.5rem

### Requirement: Tactile choice thumbs are light caps

With `choice-cap` set to `1`, as Tactile sets it, the Switch and Range knobs SHALL be light caps in both schemes, the Switch track SHALL carry the on and off state, and the selected SegmentedControl option SHALL take the Tactile highlight and sit lighter than its track in dark. With the token unset, these controls SHALL look as in Default.

#### Scenario: Switch in dark Tactile

- **WHEN** a Switch renders off and then on in a dark Tactile theme
- **THEN** the knob is a light cap with a `--control-border` ring in both states, the off track is `base-200` and the on track is the role colour

#### Scenario: Selected segment in dark Tactile

- **WHEN** a SegmentedControl renders in a dark Tactile theme
- **THEN** the selected option is lighter than its track and its label still meets the text contrast target

#### Scenario: Default switch

- **WHEN** the same Switch renders in a Default theme
- **THEN** it keeps daisyUI's knob in the role colour

#### Scenario: Override

- **WHEN** a Tactile config sets `overrides.dark["choice-cap"]` to `0`
- **THEN** the dark scheme keeps the Default switch and segment colours

### Requirement: Programmatic focus targets draw no ring

Elements with `tabindex="-1"`, which take focus from scripts or skip links and are not in the Tab order, SHALL NOT draw the 3px focus outline. Every element in the Tab order SHALL keep it.

#### Scenario: Page container after an in-page link

- **WHEN** a link to `#content` moves focus to a `tabindex="-1"` page container
- **THEN** no outline is drawn around the container
