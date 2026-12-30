# ui-icons Specification

## Purpose

Defines how an app supplies the icons that components draw, so that it can use the Tabler set, a changed copy of it, or a set of its own.

## Requirements

### Requirement: Components draw icons from the app's set

Every icon a component draws by itself SHALL come from the `icons` set of the nearest `IconProvider`. Icons an app passes through props such as `icon` SHALL render unchanged. Shapes that are part of a control, such as the `Rating` stars, are not icons in this sense.

#### Scenario: Own set

- **WHEN** an app passes a set whose `search` icon is its own component and renders `SearchInput`
- **THEN** the field shows the app's search icon

#### Scenario: Calendar month arrows

- **WHEN** an app renders `Calendar` or `DatePicker` with a set whose `chevronLeft` and `chevronRight` are its own components
- **THEN** the month buttons show the app's chevrons and keep their names

#### Scenario: Icon passed as a prop

- **WHEN** an app renders `IconButton` with an `icon` element under an `IconProvider`
- **THEN** the button shows that element

#### Scenario: Nested providers

- **WHEN** a part of the app is wrapped in a second `IconProvider`
- **THEN** components in that part use the second set

### Requirement: A missing provider is an error

A component that has to draw an icon from the set SHALL throw when neither `PurposeUIProvider` nor `IconProvider` is above it. The message SHALL name `PurposeUIProvider` and the `tabler-icons` subpath. A component that draws no such icon SHALL render without a provider.

#### Scenario: Built-in icon without a provider

- **WHEN** an app renders `SearchInput` without a provider
- **THEN** rendering throws an error that names `PurposeUIProvider` and `@ksojecki/purpose-ui/tabler-icons`

#### Scenario: No built-in icon

- **WHEN** an app renders `<Button>Save</Button>` without a provider
- **THEN** the button renders

### Requirement: An icon set is complete

The type of `icons` SHALL require a component for every icon name the library uses. The library SHALL export the types of the set, its names and its components from `icons`.

#### Scenario: Missing name

- **WHEN** an app passes a set without `close`
- **THEN** the type check fails and names `close`

### Requirement: Tabler set is available

The `tabler-icons` subpath SHALL export `tablerIcons`, a complete set with the icons the components drew before this change. An app SHALL be able to replace single icons by spreading it.

#### Scenario: Same look as before

- **WHEN** an app passes `tablerIcons`
- **THEN** every component shows the same icons as in the previous release, except the month arrows of `Calendar` and `DatePicker`, which become the chevrons `Pagination` uses

#### Scenario: One icon replaced

- **WHEN** an app passes `{ ...tablerIcons, trash: TbTrashFilled }`
- **THEN** delete buttons show the filled icon and all other icons stay the same

### Requirement: Icons from other libraries keep the component's size

A set SHALL accept any component that applies `className`, `width`, `height` and `aria-hidden` to its SVG. The component that draws the icon SHALL set its size and hide it from assistive technology, whatever default size the icon library has.

#### Scenario: Library with 24px icons

- **WHEN** a set uses icons that are 24px by default
- **THEN** they render at the same size as the Tabler icons in the same components

#### Scenario: Screen reader

- **WHEN** a screen reader reads a component that draws an icon from the set
- **THEN** the icon is not announced and the component's name is unchanged

### Requirement: Formatting icons are part of the icon set

`IconName` and `tablerIcons` SHALL include `heading`, `bold`, `italic`, `link`, `code`, `codeBlock`, `list`, `listNumbers`, and `quote` so `MarkdownEditor` draws its toolbar icons from the nearest `IconProvider`.

#### Scenario: Tabler formatting icons

- **WHEN** an app renders `MarkdownEditor` under `IconProvider` with `tablerIcons`
- **THEN** every toolbar button draws its Tabler icon hidden from assistive technology
