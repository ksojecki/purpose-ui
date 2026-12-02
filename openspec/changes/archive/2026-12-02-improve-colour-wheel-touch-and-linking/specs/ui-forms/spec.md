# Spec Delta

## MODIFIED Requirements

### Requirement: ColorWheel keeps colours in sRGB

The wheel SHALL leave the area outside the sRGB gamut at the current lightness in a neutral surface colour, without hue, and SHALL draw a visible outline along the gamut edge. Inside the edge the wheel SHALL show each colour at its hue and chroma. A handle moved outside the edge SHALL report the nearest sRGB colour with the same lightness and hue.

#### Scenario: Out of gamut

- **WHEN** the user drags a handle to the rim at a lightness where that hue cannot reach that chroma
- **THEN** `onChange` receives the in-gamut colour with lower chroma, and the handle sits at that chroma

#### Scenario: Gamut edge is marked

- **WHEN** the wheel is drawn at lightness 0.49 with the rim at chroma 0.2
- **THEN** every point outside the gamut shows the neutral surface, the edge has an outline in the theme's content colour, and no point outside the edge shows a hue

#### Scenario: Dark theme

- **WHEN** the wheel is drawn in a dark theme
- **THEN** the area outside the gamut and the edge outline use that theme's surface and content tokens

## ADDED Requirements

### Requirement: ColorWheel fits the rim to its colours

With `maxChroma="auto"`, the default, the rim SHALL sit at 1.5 times the highest handle chroma, at least 0.08 and no more than the highest in-gamut chroma at the current lightness. The rim SHALL stay fixed from the start of a pointer drag until release. A number SHALL set a fixed rim.

#### Scenario: Muted colours spread out

- **WHEN** three handles have chroma 0.07 and `maxChroma` is not set
- **THEN** each handle sits about two thirds of the way from the centre to the rim

#### Scenario: Rim holds during a drag

- **WHEN** the user drags a handle outward past the rim
- **THEN** the rim does not change until the pointer is released, and then it refits to the new colours

#### Scenario: Fixed rim

- **WHEN** `maxChroma` is 0.2
- **THEN** a colour with chroma 0.1 sits halfway from the centre to the rim

### Requirement: ColorWheel picks the handle under the pointer

Each handle SHALL have a pointer target at least 44 CSS px across, centred on it. A press on a drawn handle SHALL grab that handle. Otherwise a press inside one or more targets SHALL grab the main handle among them if there is one, else the closest. A press outside every target SHALL move the main handle to that point, or the nearest handle when no handle is main.

#### Scenario: Finger lands between handles

- **WHEN** the main handle and a linked handle are 30 px apart and the user presses 15 px from the main handle, towards the linked one
- **THEN** the main handle moves and the linked handle's `onChange` is not called

#### Scenario: Press on a drawn handle

- **WHEN** a linked handle is drawn 24 px from the main handle and the user presses the centre of the linked handle
- **THEN** the linked handle is grabbed, even though the press is inside the main handle's target

#### Scenario: Press on empty wheel

- **WHEN** the user presses 80 px from every handle on a wheel with a main handle
- **THEN** the main handle moves to that point

#### Scenario: No main handle

- **WHEN** every handle is free and the user presses away from all of them
- **THEN** the nearest handle moves to that point

### Requirement: ColorWheel keeps stacked handles visible

Handles whose positions are closer than one handle width SHALL be drawn spread around their shared point so that each is visible and has its own pointer target. The reported colours SHALL not change because of the spread.

#### Scenario: Same hue and chroma

- **WHEN** two handles have the same hue and chroma but different lightness
- **THEN** both handles are visible on the wheel, and each can be focused and dragged

### Requirement: ColorWheel can fill its container

With `size="fluid"`, the wheel SHALL fill its container's width up to 352 CSS px, stay square, and redraw sharply when its width changes.

#### Scenario: Narrow screen

- **WHEN** a fluid wheel sits in a 343 px wide column
- **THEN** the wheel is 343 px wide and high, and the colours are drawn at that size

#### Scenario: Resize

- **WHEN** the container of a fluid wheel narrows from 343 px to 240 px
- **THEN** the wheel shrinks to 240 px and redraws without blurring, and the handles stay on their colours
