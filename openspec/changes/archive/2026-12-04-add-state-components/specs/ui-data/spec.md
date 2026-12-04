# Spec Delta

## ADDED Requirements

### Requirement: Amount formats money

`Amount` SHALL format `value` with `Intl.NumberFormat` for `currency` and `locale`. Without `locale`, it SHALL use the `lang` of the nearest ancestor element, then the browser locale. It SHALL render tabular figures.

#### Scenario: Polish zloty

- **WHEN** `<Amount value={-1234.5} currency="PLN" locale="pl-PL" />` renders
- **THEN** the text is "-1234,50 zł" as `Intl.NumberFormat` formats it for that locale

### Requirement: Amount colours by sign

With `signed`, `Amount` SHALL show a plus sign on positive values, use `--color-success-ink` for positive, `--color-error-ink` for negative and the inherited text colour for zero. Without `signed`, it SHALL use the inherited text colour. The sign SHALL always be in the text, so the meaning does not depend on colour.

#### Scenario: Income

- **WHEN** `<Amount signed value={250} currency="EUR" locale="en-GB" />` renders
- **THEN** the text is "+€250.00" in `--color-success-ink`

### Requirement: Delta shows a change

`Delta` SHALL show the change from `previous` to `value` as a percentage, or as an absolute value with `format="absolute"`, with an up or down arrow. With `higherIsBetter` (default true), a rise SHALL use the success ink and a fall the error ink; with `higherIsBetter={false}` the colours swap. No change SHALL use the inherited colour. Its accessible text SHALL say the direction in words.

#### Scenario: Spending fell

- **WHEN** `<Delta value={800} previous={1000} higherIsBetter={false} />` renders
- **THEN** it shows a down arrow and "20%" in `--color-success-ink`, and its accessible text includes "down"

### Requirement: Metric shows a delta and ink text

`Metric` SHALL accept `delta`, rendered under the value. Its `tone` SHALL colour the value with `--color-<role>-ink` instead of the role fill.

#### Scenario: Warning value on a pale palette

- **WHEN** `<Metric tone="warning" label="Overdue" value="3" />` renders with a pale yellow warning colour
- **THEN** the value uses `--color-warning-ink`, which meets the text contrast target on base-100
