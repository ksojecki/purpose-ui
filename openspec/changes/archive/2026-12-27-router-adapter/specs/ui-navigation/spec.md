# Spec Delta

## ADDED Requirements

### Requirement: Links work without a router

Without `ReactRouterProvider`, every component that takes `to` SHALL render an anchor whose `href` is `to`, and SHALL render without a router and without errors. A path object SHALL become its `pathname`, `search` and `hash` joined in that order.

#### Scenario: Plain link

- **WHEN** `<Link to="/invoices">Invoices</Link>` renders with no provider and no router
- **THEN** a link named "Invoices" has `href="/invoices"`, and activating it loads that page

#### Scenario: Path object

- **WHEN** `to` is `{ pathname: '/invoices', search: '?year=2026', hash: '#total' }`
- **THEN** the link has `href="/invoices?year=2026#total"`

### Requirement: Active links work without a router

Without `ReactRouterProvider`, `MenuNavLink`, `SideNavLink` and `Dock` items SHALL set `aria-current="page"` when `to` matches the path of the browser's URL, by the same rules as with React Router, including `end`. They SHALL update when the browser reports a history or hash change. Server-rendered markup SHALL mark no link as current until the page hydrates.

#### Scenario: Nested path

- **WHEN** the URL path is `/settings/billing` and a `MenuNavLink` has `to="/settings"`
- **THEN** it has `aria-current="page"`, and with `end` set it does not

#### Scenario: Similar path

- **WHEN** the URL path is `/settings-old` and a `MenuNavLink` has `to="/settings"`
- **THEN** it does not have `aria-current`

#### Scenario: Another site

- **WHEN** `to` is an absolute URL on another origin with the same path as the current page
- **THEN** the link does not have `aria-current`

#### Scenario: Hydration

- **WHEN** a server-rendered page with a matching `MenuNavLink` hydrates
- **THEN** React reports no mismatch and the link then gets `aria-current="page"`

### Requirement: ReactRouterProvider connects links to React Router

Under `ReactRouterProvider` and a React Router router, every component that takes `to` SHALL navigate without a page load, resolve `to` against the route and the router's `basename`, and take its active state from the router. The provider SHALL work both above and below the router.

#### Scenario: Client navigation

- **WHEN** the user activates a `Link` under the provider and a router
- **THEN** the route changes and the document does not reload

#### Scenario: Basename

- **WHEN** the router has `basename="/ui"` and a `Link` has `to="/theming"`
- **THEN** its `href` is `/ui/theming`

#### Scenario: Provider above the router

- **WHEN** `ReactRouterProvider` wraps the component that renders the router
- **THEN** links inside the router navigate as they do with the provider below it

## MODIFIED Requirements

### Requirement: SideNav opens as a drawer on narrow screens

Below the `lg` breakpoint, `SideNav` SHALL show only a button labelled `openLabel` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` the drawer. Activating it SHALL open the sections in a modal dialog named by `label`. The dialog SHALL close on Escape, on its close button labelled `closeLabel`, on the backdrop and when the location changes, with or without a router. From `lg` up, the sections SHALL render inline and the button SHALL be hidden.

#### Scenario: Open the drawer

- **WHEN** the reader activates the "Browse docs" button
- **THEN** the drawer is open and the button has `aria-expanded="true"`

#### Scenario: Close after navigation

- **WHEN** the drawer is open and the route changes
- **THEN** the drawer is closed and the button has `aria-expanded="false"`

#### Scenario: Close after a hash link without a router

- **WHEN** no provider is mounted, the drawer is open and the reader follows a link to another hash on the same page
- **THEN** the drawer is closed and the button has `aria-expanded="false"`

#### Scenario: Drawer open at hydration

- **WHEN** no provider is mounted and a server-rendered `SideNav` hydrates with `open` set
- **THEN** the drawer stays open and `onOpenChange` is not called
