# ui-data Specification

## Purpose

Defines the display components in the `@ksojecki/purpose-ui/data` export group and how they present people and values to sighted and assistive-technology users.

## Requirements

### Requirement: Avatar shows the person's image

`Avatar` SHALL render the image at `src` inside a round frame and crop it to cover the frame without distortion.

#### Scenario: Image loads

- **WHEN** `Avatar` gets `name="Kamil Sojecki"` and a `src` that loads
- **THEN** it shows the image in a circle, and no initials are visible

### Requirement: Avatar falls back to initials

When `src` is missing or fails to load, `Avatar` SHALL show up to two initials, one character each, taken from the first letters of the first and last words of `name` and uppercased when the uppercase form is a single character. It SHALL show a person icon instead when `name` has no letters.

#### Scenario: No image

- **WHEN** `Avatar` gets `name="Kamil Sojecki"` and no `src`
- **THEN** it shows `KS`

#### Scenario: Image fails to load

- **WHEN** `Avatar` gets `name="Kamil Sojecki"` and a `src` that returns an error
- **THEN** it shows `KS` and no broken-image marker

#### Scenario: Single word and extra words

- **WHEN** `name` is `"kamil"` or `"Anna Maria Nowak"`
- **THEN** it shows `K` or `AN`

#### Scenario: Letter with a multi-character uppercase form

- **WHEN** `name` is `"ßara Głowacka"`
- **THEN** it shows `ßG`

#### Scenario: Name with no letters

- **WHEN** `name` is empty or only whitespace
- **THEN** it shows a person icon

#### Scenario: Source changes after a failure

- **WHEN** `src` failed to load and the consumer passes a different `src` that loads
- **THEN** it shows the new image

### Requirement: Avatar sizes

`Avatar` SHALL support the sizes `xs` (24px), `sm` (32px), `md` (40px, the default), `lg` (64px) and `xl` (96px), and SHALL scale its initials and icon with the size.

#### Scenario: Default size

- **WHEN** `Avatar` gets no `size`
- **THEN** it renders 40px wide and 40px high

#### Scenario: Large size

- **WHEN** `Avatar` gets `size="xl"`
- **THEN** it renders 96px wide and 96px high, with larger initials

### Requirement: Avatar uses theme tokens

The initials fallback SHALL use theme tokens for its background and text, never fixed colours, and SHALL keep the WCAG AA text contrast ratio of 4.5:1 in every shipped palette, light and dark.

#### Scenario: Dark theme

- **WHEN** a page with an initials `Avatar` switches between a light and a dark palette
- **THEN** the fallback colours follow the theme and the initials stay readable

### Requirement: Avatar has an accessible name

By default `Avatar` SHALL expose one image to assistive technology, named by `name`, for both the image and the initials. With `decorative`, or when `name` is blank, `Avatar` SHALL be hidden from assistive technology.

#### Scenario: Screen reader reads an avatar

- **WHEN** a screen reader reaches `<Avatar name="Kamil Sojecki" />` with or without an image
- **THEN** it announces one image named "Kamil Sojecki" and does not read the initials as text

#### Scenario: Name already shown next to it

- **WHEN** `Avatar` gets `decorative` and sits next to visible text "Kamil Sojecki"
- **THEN** a screen reader announces only the text

#### Scenario: Blank name

- **WHEN** `Avatar` gets `name=""` and shows the person icon
- **THEN** a screen reader skips it instead of announcing an unnamed image

#### Scenario: Name without letters

- **WHEN** `Avatar` gets `name="42"` and no `src`
- **THEN** it shows the person icon, and a screen reader announces an image named "42"

#### Scenario: Not focusable

- **WHEN** a keyboard user tabs through a page with an `Avatar`
- **THEN** focus never stops on the avatar itself

### Requirement: Legend lists labelled series

`Legend` SHALL render a list with one item per entry in `items`, named by `label` when it is set. Each item SHALL show its `label`, then `value` when set. Each item SHALL show `swatch` when set, otherwise a dot in `color`. Swatches SHALL be hidden from screen readers.

#### Scenario: Named list

- **WHEN** `label` is "Spending by category" and there are three items
- **THEN** a list named "Spending by category" has three list items

#### Scenario: Custom swatch

- **WHEN** an item has a `swatch`
- **THEN** the item shows the swatch and no dot

### Requirement: Legend shows shares

An item with `share` SHALL show the share as text, formatted by `formatShare` (default: rounded, with a percent sign), and a decorative bar whose width is the share clamped to 0–100 percent, in the item's `color`.

#### Scenario: Default format

- **WHEN** an item has `share` 42.4
- **THEN** it shows "42%" and a bar 42.4% wide

#### Scenario: Out of range

- **WHEN** an item has `share` 120
- **THEN** its bar is 100% wide
