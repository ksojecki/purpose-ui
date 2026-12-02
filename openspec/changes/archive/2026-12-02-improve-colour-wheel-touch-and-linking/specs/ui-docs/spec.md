# Spec Delta

## MODIFIED Requirements

### Requirement: Harmony is edited on a colour wheel

The generator SHALL show the primary, secondary and accent seeds as handles on a colour wheel, with the secondary and accent linked to the primary while they follow the harmony. Dragging the primary handle SHALL change the base colour. Dragging a linked handle SHALL turn and scale the whole harmony and SHALL not pin that seed. Dragging an unlinked handle SHALL move only that seed. A hex field and a lightness control SHALL sit beside the wheel for the base colour.

#### Scenario: Drag the base on the wheel

- **WHEN** the reader drags the base handle with the triadic scheme and no pinned seeds
- **THEN** the secondary and accent handles turn with it, 120° and 240° away, and the previews update while dragging

#### Scenario: Drag a linked handle

- **WHEN** the reader drags the linked accent handle 20° clockwise
- **THEN** the base colour and every linked seed turn 20° clockwise, the accent stays linked, and nothing is pinned

#### Scenario: Drag a linked handle outward

- **WHEN** the reader drags the linked secondary handle outward until its chroma rises by a quarter
- **THEN** the base chroma rises by a quarter, and the other linked seeds follow

#### Scenario: Drag an unlinked handle

- **WHEN** the accent is unlinked and the reader drags its handle
- **THEN** only the accent changes, and the base and secondary stay where they were

#### Scenario: Change lightness

- **WHEN** the reader lowers the lightness control
- **THEN** the base colour gets darker at the same hue, and the wheel redraws at the new lightness

## ADDED Requirements

### Requirement: Seeds are unlinked from the harmony on purpose

Each of secondary, accent and neutral SHALL have a link toggle in the seed list, announced as a pressed or unpressed button named after the seed. Unlinking SHALL pin the seed at its current colour. Linking SHALL drop the pin and return the seed to the harmony value. Typing a colour into a linked seed's field SHALL unlink it. An unlinked seed's handle SHALL be drawn as free.

#### Scenario: Unlink with the toggle

- **WHEN** the reader turns off the link toggle for Accent
- **THEN** the accent keeps its colour, the seed list shows it unlinked, its handle has a dashed outline, and a later drag of the primary handle leaves it in place

#### Scenario: Link again

- **WHEN** the reader turns on the link toggle for an unlinked Secondary
- **THEN** the secondary returns to the harmony colour and its handle is joined to the primary again

#### Scenario: Typed colour unlinks

- **WHEN** the reader types `#aa3366` into the linked Accent field
- **THEN** the accent is pinned to `#aa3366` and its link toggle shows unlinked

#### Scenario: Keyboard and screen reader

- **WHEN** a screen reader user tabs to the Accent link toggle and presses Space
- **THEN** the toggle is announced as "Link Accent to harmony", and its pressed state changes

### Requirement: Unlinking can be undone

When a seed is unlinked by typing a colour, the generator SHALL show a notice near the seed list naming the seed, with an Undo action. Undo SHALL restore the config from before the change. The notice SHALL be announced politely to screen readers and SHALL close on its own after a few seconds or when the reader dismisses it.

#### Scenario: Undo a typed colour

- **WHEN** typing a colour unlinks Secondary and the reader presses Undo in the notice
- **THEN** the secondary is linked again with its previous harmony colour, and the notice closes

#### Scenario: Toggle needs no undo

- **WHEN** the reader unlinks a seed with its link toggle
- **THEN** no notice is shown, because pressing the toggle again links it back

### Requirement: Colour wheel fills narrow screens

Below the `lg` breakpoint the generator's colour wheel SHALL fill the width of the Colours tab, up to 352 CSS px. Every wheel handle SHALL be easy to hit with a finger.

#### Scenario: Phone width

- **WHEN** the page is 375 px wide and the Colours tab is open
- **THEN** the wheel spans the tab's width, and pressing within 22 px of the primary handle moves the primary and nothing else
