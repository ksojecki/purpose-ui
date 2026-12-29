## ADDED Requirements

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
