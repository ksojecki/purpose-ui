# ui-navigation Specification

## Purpose

Defines the navigation components in the `@ksojecki/purpose-ui/navigation` export group.

## Requirements

### Requirement: Breadcrumbs show the path to the current page

`Breadcrumbs` SHALL render a `<nav>` named by `label` (default "Breadcrumb") holding an ordered list of `items`. Each item except the last SHALL render as a router link when it has `to` and as text otherwise. The last item SHALL render as text with `aria-current="page"`.

#### Scenario: Trail with links

- **WHEN** `items` is Home (`/`), Categories (`/categories`), Food
- **THEN** Home and Categories are links to `/` and `/categories`, and Food is text marked as the current page

#### Scenario: Translated landmark

- **WHEN** `label` is "Ścieżka"
- **THEN** the navigation landmark is named "Ścieżka"
