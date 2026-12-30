# ui-typography Specification

## Purpose

Defines the text components in the `@ksojecki/purpose-ui/typography` export group and how they mark up text for sighted and assistive-technology users.

## Requirements

### Requirement: Kbd shows a keyboard key

`Kbd` SHALL render its children in a native `<kbd>` element with the daisyUI `kbd` class. Native `<kbd>` props SHALL pass through.

#### Scenario: A key

- **WHEN** `Kbd` renders "Esc"
- **THEN** the page has a `<kbd>` element with the text "Esc"

### Requirement: Kbd sizes

`Kbd` SHALL accept `size` of `xs`, `sm`, `md` or `lg`, defaulting to `sm`, and SHALL apply the matching daisyUI size class.

#### Scenario: Large key

- **WHEN** `size` is "lg"
- **THEN** the `<kbd>` has the `kbd-lg` class

### Requirement: Paragraph text colour follows its container

`Paragraph` with the default tone SHALL NOT set a text colour of its own; it SHALL use the colour of its container. `tone="muted"` SHALL use that inherited colour at reduced strength. On a page surface both look as before: base content, and base content at 70%.

#### Scenario: Paragraph on the page

- **WHEN** a `Paragraph` renders directly on `base-100`
- **THEN** its text colour is `--color-base-content`

#### Scenario: Paragraph on a coloured surface

- **WHEN** a `Paragraph` renders inside an element whose text colour is `--color-primary-content`
- **THEN** its text colour is `--color-primary-content`

### Requirement: Markdown renders formatted content inside Prose

`Markdown` SHALL parse CommonMark core syntax and GFM strikethrough, task lists, and tables into React elements inside `Prose`. Rendered `ul` and `ol` elements SHALL carry `role="list"`. `Markdown` SHALL render cleanly under `react-dom/server` without touching `window` or `document`.

#### Scenario: Headings, formatting, and lists

- **WHEN** `Markdown` renders `"# Notes\n\n- **One**\n- _Two_"`
- **THEN** the output contains a heading `"Notes"`, a `ul` with `role="list"`, bold `"One"`, and italic `"Two"`

#### Scenario: Server-side rendering

- **WHEN** `Markdown` is rendered with `renderToStaticMarkup`
- **THEN** it renders without accessing `window` or `document`

### Requirement: Markdown neutralises raw HTML and unsafe links

`Markdown` SHALL render raw HTML as escaped text rather than injecting DOM nodes, and SHALL allowlist link protocols (`http:`, `https:`, `mailto:`, relative paths, and `#` fragments) so `javascript:` and `data:` URLs cannot execute.

#### Scenario: Unsafe HTML and javascript links are neutralised

- **WHEN** `Markdown` renders `"<script>alert(1)</script> [click](javascript:alert(1))"`
- **THEN** no `<script>` element and no `javascript:` link appear in the DOM
