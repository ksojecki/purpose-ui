# ui-themes Specification

## Purpose

Defines how `@ksojecki/purpose-ui` themes are configured, generated and checked: the JSON theme config, the light and dark daisyUI themes it produces, their contrast guarantees and the `purpose-ui-theme` CLI.

## Requirements

### Requirement: Theme config is a versioned JSON document

A theme config SHALL be a JSON object with `version: 1`, a `name` (lowercase letters, digits and hyphens, not ending in `-dark`) and `colors.primary`, `colors.secondary`, `colors.accent` and `colors.neutral` as CSS hex colours. Optional fields are `colors.info`, `colors.success`, `colors.warning`, `colors.error`, `contrast` (`AA` or `AAA`, default `AA`), `shape` and `overrides`. The package SHALL ship a JSON Schema that accepts exactly these documents.

#### Scenario: Minimal config

- **WHEN** a config has only `version`, `name: "acme"` and the four required colours
- **THEN** it is accepted, with the default status colours, contrast target `AA` and the default shape

#### Scenario: Schema matches the parser

- **WHEN** a config is validated against the shipped JSON Schema and parsed by the generator
- **THEN** both accept it or both reject it

### Requirement: Invalid config is rejected with a located message

The generator SHALL reject a config that does not match the format. The error SHALL name the JSON path of every invalid field and say what is expected there. It SHALL produce no CSS.

#### Scenario: Bad colour

- **WHEN** `colors.primary` is `"teal"`
- **THEN** generation fails with an error naming `colors.primary` and saying a hex colour such as `#2f6b7a` is expected

#### Scenario: Unknown version

- **WHEN** `version` is `2`
- **THEN** generation fails with an error saying that this package version supports config version `1`

### Requirement: A config produces a light and a dark theme

The generator SHALL produce two daisyUI themes, `<name>` (light, `color-scheme: light`, `prefersdark: false`) and `<name>-dark` (dark, `color-scheme: dark`, `prefersdark: true`). Each theme SHALL define every token that the built-in `themes/*.css` palettes define, so components render without fallbacks.

#### Scenario: Token parity with built-in palettes

- **WHEN** a valid config is generated
- **THEN** each of its two themes defines the same set of custom properties as the matching `generic` or `generic-dark` block in `themes/generic.css`

#### Scenario: Drop-in CSS

- **WHEN** the generated CSS is imported after `@plugin 'daisyui' { themes: false; }` and `@ksojecki/purpose-ui/theme.css`
- **THEN** `<html data-theme="acme">` and `<html data-theme="acme-dark">` render components in the generated colours, and with no `data-theme` the OS colour scheme picks one

### Requirement: Generated colours keep the seed's hue

Each generated role colour SHALL keep the OKLCH hue of its seed within 3 degrees, unless the seed's chroma is below 0.02, which makes its hue meaningless. Only lightness and chroma change to meet contrast and to fit the sRGB gamut.

#### Scenario: Primary hue held in dark

- **WHEN** `colors.primary` is `#2f6b7a`
- **THEN** both the light and the dark `--color-primary` are within 3 degrees of that colour's OKLCH hue

### Requirement: Generated text pairs meet the contrast target

For each theme, every text pair SHALL reach 4.5:1 for `AA` or 7:1 for `AAA`, measured as the WCAG 2 contrast ratio of the final sRGB values. Text pairs are each role colour with its `-content` colour, `base-content` on `base-100`, `base-200` and `base-300`, and `--ink-muted` on `base-100` and `base-200`.

#### Scenario: Low-contrast seed is adjusted

- **WHEN** `colors.warning` is `#f5d76e` (light yellow) and the target is `AA`
- **THEN** the light theme's `warning` and `warning-content` pair is at least 4.5:1

#### Scenario: AAA target

- **WHEN** `contrast` is `AAA`
- **THEN** every text pair in both themes is at least 7:1

### Requirement: Generated boundaries meet 3:1

For each theme and either target, `--control-border` on `base-100` and the focus ring (70% primary over `base-100`) on `base-100` SHALL reach at least 3:1.

#### Scenario: Light primary seed

- **WHEN** `colors.primary` is `#9fd3e0`
- **THEN** the light theme's focus ring is at least 3:1 on `base-100`

### Requirement: Overrides are applied verbatim and reported

`overrides.light` and `overrides.dark` SHALL map token names (without the `--` prefix, such as `color-primary` or `navbar-bg`) to CSS values. The generator SHALL use each override in place of the derived value for that scheme without adjusting it. Overrides SHALL name only generated tokens. The contrast report SHALL include every pair an override takes part in.

#### Scenario: Pinned navbar colour

- **WHEN** `overrides.light["navbar-bg"]` is `#123456`
- **THEN** the light theme's `--navbar-bg` is exactly `#123456`, and the rest of the theme is unchanged

#### Scenario: Override that fails contrast

- **WHEN** `overrides.light["color-primary-content"]` makes the primary pair 2.1:1
- **THEN** the report lists that pair as failing, with its measured ratio and the 4.5:1 threshold

#### Scenario: Unknown token

- **WHEN** `overrides.dark` names `color-brand`
- **THEN** generation fails with an error naming `overrides.dark.color-brand`

### Requirement: Generation is deterministic

The same config and package version SHALL produce byte-identical CSS. The CSS SHALL start with a comment naming the generator, the package version and the theme name, and saying that the file is generated from a config and should not be edited by hand.

#### Scenario: Rebuild without changes

- **WHEN** the same config is generated twice
- **THEN** the two CSS outputs are identical

### Requirement: CLI builds CSS from a config file

The `purpose-ui-theme` executable SHALL support `build <config> -o <out.css>`, which writes the generated CSS and prints the contrast report. It SHALL exit with a non-zero status, and leave an existing output file untouched, when the config is invalid or a required pair fails, unless `--allow-contrast-failures` is passed.

#### Scenario: Successful build

- **WHEN** an app runs `npx purpose-ui-theme build purpose-ui.theme.json -o src/acme.theme.css`
- **THEN** `src/acme.theme.css` contains both themes and the command exits with status 0

#### Scenario: Invalid config

- **WHEN** the config has an invalid colour
- **THEN** the command prints the located error, exits non-zero, and does not write the output file

### Requirement: CLI checks that CSS is current

`purpose-ui-theme check <config> -o <out.css>` SHALL exit with status 0 only when the output file exists, equals what `build` would write, and every required pair passes. It SHALL NOT write any file.

#### Scenario: Stale CSS in CI

- **WHEN** the config was edited but the CSS was not rebuilt
- **THEN** `check` exits non-zero and says that the output is out of date and to run `build`

### Requirement: CLI writes a starter config

`purpose-ui-theme init [file]` SHALL write a valid config, by default `purpose-ui.theme.json`, with the `$schema` URL and the `generic` palette's seed colours. It SHALL refuse to overwrite an existing file.

#### Scenario: Starter config

- **WHEN** an app runs `npx purpose-ui-theme init` in a directory without `purpose-ui.theme.json`
- **THEN** the file is created and `purpose-ui-theme build` accepts it
