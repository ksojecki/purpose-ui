## ADDED Requirements

### Requirement: Component pages declare a tier

Every component page SHALL declare one tier: `primitive` (one element, no other library component inside), `composite` (assembles primitives of one domain and owns state, async work or accessibility behaviour) or `pattern` (a ready-made page fragment that joins components from several groups). The docs build SHALL fail for a page with a missing or unknown tier.

#### Scenario: Page without a tier

- **WHEN** a component page has no `tier` in its frontmatter
- **THEN** the docs build fails and the error names the page

#### Scenario: Unknown tier

- **WHEN** a page declares `tier: widget`
- **THEN** the docs build fails and the error lists the three valid tiers

### Requirement: Sidebar groups pages by tier

Inside a component group without subgroups, the sidebar SHALL list pages under the headings Primitives, Composites and Patterns, in that order, alphabetically within each. A tier with no pages in the group SHALL show no heading. A group whose pages share one tier SHALL show no tier heading. A group with subgroups SHALL keep its subgroup headings.

#### Scenario: Group with two tiers

- **WHEN** the reader opens the Actions section
- **THEN** Button, ButtonGroup and IconButton appear under Primitives and DownloadButton and ExportMenu under Composites

#### Scenario: Group with subgroups

- **WHEN** the reader opens the Forms section
- **THEN** the headings are the existing subgroups, not tiers

### Requirement: Page and component index show the tier

A component page SHALL show its tier as a label under the title with a one-line definition. The All components page SHALL list each group's components under tier headings.

#### Scenario: Reading a page

- **WHEN** the reader opens the ExportMenu page
- **THEN** the label Composite and its definition appear under the title

### Requirement: A page's tier matches its source

A docs test SHALL fail when a `primitive` page's main component imports another component from the library, or when a `composite` or `pattern` page's main component imports none.

#### Scenario: Primitive that composes

- **WHEN** a page marked `primitive` documents a component that imports `Button`
- **THEN** the test fails and names the page and the import
