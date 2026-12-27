# Spec Delta

## ADDED Requirements

### Requirement: PublicLayout takes its page from a prop or the router

`PublicLayout` SHALL render `page` in its main region when `page` is given. Otherwise it SHALL render the matched child route under `ReactRouterProvider`, and an empty main region without the provider. `children` SHALL stay extra megamenu items.

#### Scenario: Without a router

- **WHEN** `PublicLayout` renders with `page={<Accounts />}` and no provider or router
- **THEN** the main region shows `Accounts`, and the navbar and footer links are plain anchors

#### Scenario: Route element

- **WHEN** `PublicLayout` is a route element under `ReactRouterProvider` and `page` is not set
- **THEN** the main region shows the matched child route

#### Scenario: Full screen

- **WHEN** `page` and `fullScreen` are set
- **THEN** the main region fills the viewport with `page` and the footer is hidden
