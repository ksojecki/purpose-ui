## ADDED Requirements

### Requirement: Docs header is the library navbar

The docs site header SHALL be rendered by the library's `Navbar`, with the theme menu, source link and Build a theme button at its end, so it takes `--navbar-bg` and `--navbar-content` from the active theme.

#### Scenario: Custom theme with a strong navbar

- **WHEN** the reader turns on "Use on this site" for a theme with `navbar: "strong"`
- **THEN** the site header's background equals the preview navbar's background

#### Scenario: Generic palette

- **WHEN** the site uses `generic`
- **THEN** the header is plain: its background equals the page background, with a hairline below

## MODIFIED Requirements

### Requirement: Generator starts with brand colours in the layout

The generator's starter config SHALL set `navbar: plain`, `navbarColor: primary` and `headingColor: secondary`, so a new theme shows secondary in the headings and, once the reader picks a light or strong navbar, primary in the navbar.

#### Scenario: Fresh generator

- **WHEN** the reader opens the generator with no saved draft or share link
- **THEN** the Navbar style control shows Plain, the Navbar colour control shows Primary and the Heading colour control shows Secondary
