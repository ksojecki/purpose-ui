# Spec Delta

## ADDED Requirements

### Requirement: recharts is an optional peer dependency

The published package SHALL declare `recharts` ^3.11.3 as an optional peer dependency. Only the `charts` subpath SHALL import it, and `charts` SHALL NOT import `react-router`. The install docs SHALL say that `charts` needs `recharts`.

#### Scenario: App without charts

- **WHEN** an app installs the package without `recharts` and imports only other subpaths
- **THEN** the package manager reports no missing peer, does not install `recharts`, and the app builds

#### Scenario: App with charts

- **WHEN** an app installs `recharts` and renders `LineChart`
- **THEN** the app builds and the chart renders without console errors

#### Scenario: Charts without recharts

- **WHEN** an app imports from `charts` without installing `recharts`
- **THEN** the build fails on the unresolved `recharts` import, and the install docs had told the developer to install it
