## ADDED Requirements

### Requirement: Formatting icons are part of the icon set

`IconName` and `tablerIcons` SHALL include `heading`, `bold`, `italic`, `link`, `code`, `codeBlock`, `list`, `listNumbers`, and `quote` so `MarkdownEditor` draws its toolbar icons from the nearest `IconProvider`.

#### Scenario: Tabler formatting icons

- **WHEN** an app renders `MarkdownEditor` under `IconProvider` with `tablerIcons`
- **THEN** every toolbar button draws its Tabler icon hidden from assistive technology
