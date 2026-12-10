## ADDED Requirements

### Requirement: Footer aligns quietly with page content

`Footer` SHALL render an unboxed `<footer>` with `data-print="hide"`, a hairline top border, and its content inside a `PageContainer` sized by `width` (default `'standard'`). Text, links, and actions SHALL render at `text-sm` in muted ink (`--ink-muted`), with links and actions shifting to `base-content` and underlining on hover while keeping keyboard focus visible. `PublicLayout` SHALL forward its `width` prop to `Footer`.

#### Scenario: Simple footer aligns in one row on desktop

- **WHEN** `Footer` renders with `text` and `links` on a desktop viewport
- **THEN** `text` sits at the start and `links` sit at the end inside `PageContainer`, using muted ink without resting primary underlines

#### Scenario: PublicLayout aligns its footer to the page width

- **WHEN** `PublicLayout` renders with `width="wide"` and `footerText`
- **THEN** the `Footer` inside `PublicLayout` uses `PageContainer` with `width="wide"`

### Requirement: Footer lays out sections as left-aligned columns

When `sections` is non-empty, `Footer` SHALL omit `links` and render left-aligned columns of `role="list"` link lists with muted uppercase headings. When `text` or `actions` are also present, `Footer` SHALL render them in a hairline-separated bottom bar below the columns.

#### Scenario: Sectioned footer renders columns above the bottom bar

- **WHEN** `Footer` renders with `sections`, `text`, and `actions`
- **THEN** each section renders a `role="list"` column of links, `links` is omitted, and `text` and `actions` render in the bottom bar
