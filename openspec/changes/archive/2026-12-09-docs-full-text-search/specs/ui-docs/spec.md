## ADDED Requirements

### Requirement: Header search matches page text

The docs header search SHALL match the text of guide and component pages as well as their titles, in the browser and without a search service. Title matches SHALL rank before group matches, and group matches before text matches. Text-only matches SHALL be listed under a `Page text` group heading. The page text SHALL load as a separate chunk, outside the main bundle, and code blocks SHALL be left out of it. Inline code in the page text SHALL stay searchable, with its text kept as written.

#### Scenario: Hook name in the page body

- **WHEN** a reader types `useShare` in the header search
- **THEN** the Action hooks page is listed under the `Page text` heading

#### Scenario: Title outranks text

- **WHEN** the query matches one page's title and another page's body
- **THEN** the title match is listed first
