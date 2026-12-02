# Spec Delta

## ADDED Requirements

### Requirement: ColorWheel edits hue and chroma with handles

`ColorWheel` SHALL draw a hue circle at a given OKLCH lightness, with hue as the angle and chroma as the distance from the centre. Each handle SHALL show its colour at its position. Moving a handle SHALL keep its lightness and call `onChange` with the handle's id and a lowercase `#rrggbb` value.

#### Scenario: Drag a handle

- **WHEN** the user drags the "Primary" handle a quarter turn clockwise
- **THEN** `onChange` receives `primary` and a hex colour whose OKLCH hue is about 90° higher, with the same lightness

#### Scenario: Controlled value

- **WHEN** the app passes a new `value` for a handle
- **THEN** the handle moves to that colour's hue and chroma without calling `onChange`

### Requirement: ColorWheel shows linked handles

A handle SHALL be one of three kinds: main, linked or free. Linked handles SHALL be joined to the main handle by a line, so a colour harmony reads as one shape. Free handles SHALL look different from linked ones by more than colour.

#### Scenario: Harmony shape

- **WHEN** a main handle and two linked handles are 120° apart
- **THEN** the wheel shows three handles joined to the main one, and a free handle is drawn with a dashed outline

### Requirement: ColorWheel keeps colours in sRGB

The wheel SHALL mark the area outside the sRGB gamut at the current lightness. A handle moved there SHALL report the nearest sRGB colour with the same lightness and hue.

#### Scenario: Out of gamut

- **WHEN** the user drags a handle to the rim at a lightness where that hue cannot reach that chroma
- **THEN** `onChange` receives the in-gamut colour with lower chroma, and the handle sits at that chroma

### Requirement: ColorWheel is labelled and keyboard operable

The wheel SHALL have a visible label. Each handle SHALL be reachable with Tab, SHALL be announced as a slider with the handle's label, and SHALL announce its hue in degrees and its chroma. Left and Right SHALL turn the hue by 1°, Up and Down SHALL change chroma by 0.01, and with Shift held each step SHALL be ten times larger.

#### Scenario: Keyboard edit

- **WHEN** the "Accent" handle has focus and the user presses Shift+Right
- **THEN** `onChange` receives `accent` with the hue 10° higher, and the screen reader announces the new hue

#### Scenario: Disabled

- **WHEN** `disabled` is set
- **THEN** no handle can be moved by pointer or keyboard and `onChange` is not called
