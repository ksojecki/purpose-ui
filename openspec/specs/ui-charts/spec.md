# ui-charts Specification

## Purpose

Defines the chart components exported from `@ksojecki/purpose-ui/charts`: what they draw and how they behave for keyboard, screen reader and theme.

## Requirements

### Requirement: LineChart draws named series on numeric axes

`LineChart` SHALL take a visible `label` and a list of series, each with a name, `{ x, y }` points and a kind of `line` or `points`, and draw them on shared numeric axes. A line SHALL join its points in ascending x order. `xTicks` SHALL set the x axis ticks. The chart SHALL NOT animate.

#### Scenario: Lines and points together

- **WHEN** a chart has a `points` series and a `line` series with different x values
- **THEN** the points are drawn as markers and the line as one unbroken path, and the section is named by the label

#### Scenario: Single point in a line series

- **WHEN** a `line` series has one plottable point
- **THEN** that point is drawn as a marker

#### Scenario: Whole-number x values

- **WHEN** every x value is an integer
- **THEN** the x axis ticks are whole numbers, such as 2025 and 2026, and fractional x values keep fractional ticks

#### Scenario: Whole-number x values in a fixed fractional range

- **WHEN** every x value is an integer and `xDomain` is `[2024.5, 2026.5]`
- **THEN** the x axis ends at 2024.5 and 2026.5 and its ticks are 2025 and 2026 only

#### Scenario: Value that cannot be plotted

- **WHEN** a point has a non-finite coordinate
- **THEN** it is left out and the other points are drawn

### Requirement: Fixed domains clip data

`xDomain` and `yDomain` SHALL fix the range of their axis. Lines SHALL be clipped to the plot area. A point on the edge of the range SHALL be drawn whole and a point outside it SHALL NOT be drawn.

#### Scenario: Line leaves the range

- **WHEN** a line goes above the upper bound of `yDomain`
- **THEN** the axis keeps the bound and the line ends at the plot edge

#### Scenario: Point on the edge

- **WHEN** a point's y equals a bound of `yDomain`
- **THEN** its whole marker is visible

### Requirement: Logarithmic y axis uses powers of ten

With `yScale="log"` the chart SHALL leave out points with y at or below zero, extend the range to whole decades, show at most seven evenly spaced powers of ten as ticks, and label them with superscript exponents. A given `yDomain` that holds fewer than two powers of ten SHALL also get its two bounds as ticks. A `yDomain` with a bound at or below zero SHALL be ignored.

#### Scenario: Wide range

- **WHEN** the y values run from 1e-30 to 1e30 with no `yDomain`
- **THEN** the axis has no more than seven ticks, labelled like 10⁻³⁰

#### Scenario: Fixed log range

- **WHEN** `yDomain` is `[0.001, 10]`
- **THEN** every tick is a power of ten inside that range

#### Scenario: Fixed log range with fewer than two powers of ten

- **WHEN** `yDomain` is `[2, 8]`
- **THEN** the axis has ticks at 2 and 8

#### Scenario: Zero in the data

- **WHEN** a series contains a point with y of 0
- **THEN** that point is left out and the axis renders

### Requirement: Chart says when there is nothing to plot

When no series has a plottable point, `LineChart` SHALL show its label and the `emptyLabel` text, `No data` by default, in place of the plot.

#### Scenario: Empty series

- **WHEN** `series` is empty or every series has no plottable point
- **THEN** the text is shown and no plot or table is rendered

### Requirement: Series are told apart without colour

Series SHALL take the theme chart colours in order, repeating after six, together with a line dash or marker shape, so that up to twelve series of one kind differ without colour. A chart with two or more series SHALL show a legend that repeats each colour, dash and marker, with names in the normal text colour.

#### Scenario: Seven series

- **WHEN** a chart has seven line series
- **THEN** the seventh has the first series' colour and a different dash pattern

#### Scenario: Fifth series

- **WHEN** a chart has five line series
- **THEN** the fifth has the first series' dash and also has markers, in the plot and in the legend

#### Scenario: Dark theme

- **WHEN** the page switches to a dark theme
- **THEN** series, axes, text and tooltip follow the theme tokens

### Requirement: Chart data is available to keyboard and screen reader users

The plot SHALL be focusable, carry the label as its accessible name, move through x values in ascending order with the left and right arrow keys, and announce the values at the current x.

#### Scenario: Arrow keys

- **WHEN** the plot has focus and the user presses the right arrow
- **THEN** the tooltip moves to the next x value and its text is announced

#### Scenario: Repeated x

- **WHEN** a series has three points at the same x
- **THEN** the tooltip at that x shows all three values

#### Scenario: Many values at one x

- **WHEN** there are more than twelve values at one x
- **THEN** a series with several of them shows its lowest and highest value and their count

#### Scenario: Tooltip order

- **WHEN** several series have a point at the same x
- **THEN** the tooltip and the status text list them in series order, as the legend and the table do, whatever their names

### Requirement: Chart has a text alternative

`LineChart` SHALL include a table hidden visually, captioned with the label, listing x and the value of each series. With more than 100 x rows it SHALL list 100 evenly spaced rows including the first and last, and the caption SHALL state the shown and total counts.

#### Scenario: Small data set

- **WHEN** two series have four x values in total
- **THEN** a screen reader finds a table with four rows and a column per series

#### Scenario: Long data set

- **WHEN** a series has 5000 points
- **THEN** the table has 100 rows and its caption ends with "(100/5000)"
