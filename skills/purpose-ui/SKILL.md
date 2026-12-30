---
name: purpose-ui
description: Build React UI with @ksojecki/purpose-ui components, semantic purpose props and plain page layout instead of hand-written daisyUI classes or raw elements. Use when writing or reviewing JSX in a project that depends on @ksojecki/purpose-ui.
---

# purpose-ui

Use `@ksojecki/purpose-ui` for every pattern it covers. Docs with live examples and props: [sojecki.pl/ui](https://sojecki.pl/ui/). For styles, palettes and dark mode, use `purpose-ui-theming`.

## I want to

Start here. Find the intent, then read the component's line under Components for its props. `purpose-ui-skills catalog --intent <word>` prints the matching catalogue entries.

| I want to                          | Use                                                                                                      |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------- |
| save a form                        | `Button` or `IconButton` with `purpose="save"`                                                           |
| cancel                             | `Button` or `IconButton` with `purpose="cancel"`                                                         |
| delete an item                     | `IconButton` with `purpose="delete"`, then `ConfirmDialog`                                               |
| create or add an item              | `Button` or `IconButton` with `purpose="create"`                                                         |
| edit an item                       | `IconButton` with `purpose="edit"`                                                                       |
| confirm a step                     | `Button` with `purpose="confirm"`                                                                        |
| go forward (Next, Continue)        | `Button` with `purpose="proceed"`, or `Link` to a route                                                  |
| go back                            | `BackLink` when the parent route is known, else `useGoBack` with an `icon` `Button` and `purpose="back"` |
| close a panel, dialog or message   | `IconButton` with `purpose="dismiss"`                                                                    |
| retry after a failure              | `Button` with `icon` and `purpose="retry"`                                                               |
| refresh data                       | `Button` with a refresh `icon` and `purpose="utility"`                                                   |
| print the page                     | `usePrint` with a `utility` `Button`                                                                     |
| download a file                    | `DownloadButton`                                                                                         |
| export in several formats          | `ExportMenu`                                                                                             |
| share a link                       | `useShare` with a `utility` `Button` or menu item                                                        |
| copy a value                       | `CopyButton`, or `useCopy` from a menu item                                                              |
| show a value to copy (ID, link)    | `CopyField`                                                                                              |
| show a secret once (API token)     | `CopyField` in a `ModalWindow` with a soft warning `Alert`, never inside an `Alert`                      |
| switch something on and off        | `ToggleButton`, or `Switch` in a form                                                                    |
| search as the user types           | `SearchInput`                                                                                            |
| enter a password                   | `PasswordInput`                                                                                          |
| show that a load failed            | `ErrorState`                                                                                             |
| show that something is loading     | `LoadingState`                                                                                           |
| ask "are you sure?" before a step  | `ConfirmDialog`                                                                                          |
| guard unsaved changes              | `UnsavedChangesGuard`                                                                                    |
| step through periods (month, week) | `PeriodNavigator`                                                                                        |
| link to another site               | `ExternalLink`                                                                                           |
| skip to the main content           | `SkipLink`                                                                                               |
| keep page actions tidy on a phone  | `PageActions`                                                                                            |
| show something only when printing  | `PrintOnly`, or `ScreenOnly` for screen only                                                             |

## Rules

- Import from a group subpath (`@ksojecki/purpose-ui/actions`), never from the package root.
- Do not hand-write daisyUI component classes (`btn`, `alert`, `badge`, `table`, `input`, `select`, `card`, `modal`, ...) or raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<table>`, `<dialog>` and `<h1>`-`<h4>` when a component below covers them.
- Pick a semantic `purpose`, never a colour, and use `emphasis` (`high`, `normal`, `low`) to change how loud an action is. Actions and `Alert` take no `tone` or `variant`; `Dropdown` and `Popover` set their trigger with `triggerPurpose`.
- Lay out with Tailwind utilities in your JSX (flex, grid, gap, responsive variants). Do not add local classes or components that repeat a pattern the library has.
- Do not size icons inside `Button` or `IconButton`; the button sizes them.
- Wrap the app root in `PurposeUIProvider` from `@ksojecki/purpose-ui/provider`, above error boundaries. A component that draws a built-in icon throws without it, and the type check does not report the missing provider. See `provider` below.
- `react-router` is an optional peer; only `@ksojecki/purpose-ui/react-router` imports it. Links are plain anchors by default. In an app on React Router, pass `router={reactRouter}` to `PurposeUIProvider`, or every link loads a new page and `PublicLayout` renders no child route; no build or type error reports this. With it, components that take `to` must render inside a router. Without React Router, pass `PublicLayout` its content as `page`.
- `recharts` is an optional peer. Imports from `charts` need it installed.

## Purpose values

Each colour role means one thing. Pick the purpose for what the action does and let it choose the role:

| Role                          | Means                               | Purposes and components                                                 |
| ----------------------------- | ----------------------------------- | ----------------------------------------------------------------------- |
| primary                       | the main step; links; where you are | `save`, `confirm`, `proceed`; `Link`; current `SideNav` and `Menu` item |
| secondary                     | adding and organising               | `create`; `Badge purpose="tag"`; active tab                             |
| accent                        | selected, current, new              | checked controls; current step; `Badge purpose="highlight"`             |
| neutral                       | tools and chrome                    | `edit`, `retry`, `utility`, `toggle`; navbar; tooltips                  |
| default / ghost               | stepping back                       | `cancel`, `back`, `neutral`; `dismiss`; icon buttons without a purpose  |
| info, success, warning, error | outcomes only                       | `Alert`, status badges; `delete` (error)                                |

A page header, a form or a dialog holds at most one solid primary action (`save`, `confirm` or `proceed`). A retry after an error is not an error: do not give it the error colour. The [Theming guide](https://sojecki.pl/ui/guides/theming/#which-role-paints-what) has the full table.

- `ActionPurpose` (`Button`, `Link`, icon actions): `save`, `confirm`, `proceed`, `create`, `edit`, `retry`, `utility`, `toggle`, `delete`, `cancel`, `back`, `dismiss`, `neutral`
  - `proceed` is a forward step that saves nothing (Next, Continue). `retry` follows a failure and stays neutral, never error. `utility` covers tools that change no data (print, export, refresh). `toggle` switches something on and off: pass `pressed`, which sets `aria-pressed`, and keep the label the same in both states. `dismiss` closes a panel or message. `back` returns to the previous place.
  - `emphasis`: `high` is solid, `normal` soft, `low` no fill with the role's ink as text. Use `low` for a second action next to a solid one.
  - `IconButton` shows its own icon for `save`, `confirm`, `proceed`, `create`, `edit`, `retry`, `delete`, `cancel`, `back` and `dismiss`, so `icon` is optional for them. `utility`, `toggle`, `neutral` and no purpose need an `icon`.
- `StatusPurpose` (`Alert`): `info`, `success`, `warning`, `error`
- `BadgePurpose` (`Badge`): `StatusPurpose` plus `neutral`, `tag` (a category, secondary colour) and `highlight` (new or featured, accent colour)
- `ProgressPurpose` (`Progress`): `StatusPurpose` plus `neutral`; without a purpose the bar uses the accent colour
- `RangePurpose` (`Range`): `primary` plus `StatusPurpose`

## Layout: plain first

Lay out pages with plain sections, spacing and dividers: `PageHeader appearance="plain"`, `Section appearance="plain"`, `Divider`. Frame a block (`Card`, a default `Section`, `Metric appearance="boxed"`) only when the box carries meaning: a repeated item in a collection, a dialog, or a group that must stand apart from its surroundings.

## Components

Each line starts with the components it describes.

### actions

- `Button`: a labelled action; set `purpose` and `type`. `icon` adds an icon before the label, and `icon` alone uses the purpose's default icon (`back`, `retry`, `dismiss` and the other purposes `IconButton` has icons for).
- `ButtonGroup`: buttons that belong together.
- `IconButton`: an icon-only action; always pass an accessible `label`.
- `FloatingActionButton`: the main action of a page as an icon button fixed to a viewport corner; pass `label` and `placement`.
- `ExpandToggle`: a chevron button with `aria-expanded` that shows and hides content elsewhere; pass `controls`.
- `useGoBack`, `usePrint`, `useShare`, `useCopy`, `useDownload`: the intent behaviours as hooks, for a `Button`, a menu item or a dock entry. `useShare`, `useCopy` and `useDownload` return `liveRegion`; render it once.
- `CopyButton`: copies `value` to the clipboard and announces the result; icon-only unless `iconOnly={false}`. Pass a specific `label` such as "Copy link".
- `DownloadButton`: saves a file; `href` for an existing file, or `getFile` returning a `Blob` plus `filename` for one the app builds (shows loading, reports `onDownloadResult`).
- `ExportMenu`: a menu button with one item per file format (`formats` with `label`, `filename`, `getFile`).
- `ToggleButton`: a two-state icon button (`pressed`, `onPressedChange`, optional `pressedIcon`). Name the thing, not the state.
- `ButtonSizeProvider`: sets the size of every button inside it.

### data

- `DataTable`: tables from objects (`rows`, optional `columns` with `kind: 'number'`, `format`, `render`, `compare`, `sortValue`, `reorderable: false`; multi-row inference with `Intl` formatting via `locale` or ancestor `lang`; `getHeader` and `labels` for translations; `sortable` columns with controlled `sort`/`onSortChange` or client-side `sortMode="client"`/`defaultSort`; `scroll="vertical"` with `maxHeight`, sticky headers and row virtualisation; `columnOrder`/`onColumnOrderChange` for drag and keyboard reordering; `getSubRows` for expandable tree rows with `defaultExpanded` or controlled `expanded`/`onExpandedChange`, and `hideHeader`). Prefer it over writing `thead`/`tr`/`td`.
- `DescriptionList`: term and description pairs in a `<dl>` (`items` with `term`, `description`); `layout="stacked"` always stacks. Use it for the details of one record.
- `Table`: a styled table when you need to write the rows yourself.
- `Metric`, `MetricGroup`: a labelled value (with an optional `delta`) and a row of them. `tone` colours the value with the role ink.
- `Amount`: money formatted with `Intl.NumberFormat` (`value`, `currency`, `locale`); `signed` adds a plus sign and colours income and expense. Use it instead of `text-success` and `text-error`.
- `Delta`: the change from `previous` to `value` with an arrow, in good or bad ink; `higherIsBetter={false}` for spending, `format="absolute"` for a difference.
- `Legend`: a key for a chart or map; items with `color` or `swatch`, and optional `value` and `share` bars.
- `Avatar`: an image or initials for a person.
- `CopyField`: a labelled read-only value (token, key, ID, link) in monospace that wraps, with a copy button and an optional `hint`. For a secret shown once, put it in a `ModalWindow`.
- `Timeline`: events in order with connectors (`items` with `title`, `time`, `dateTime`, `description`, `icon`, `purpose`, `status`); `orientation="horizontal"` for a row. Set `status` so state is not only colour.

### charts

- `LineChart`: named series as `line` or `points` on numeric axes, with `label`, optional `xDomain`, `yDomain`, `xTicks`, `yScale="log"` and `emptyLabel`. It has keyboard support and a hidden data table.

### feedback

- `Alert`: a status message with a `StatusPurpose` and a purpose icon. Inline alerts are soft; `emphasis="high"` fills it for a message that must not be missed. `Toast` and the errors of `FormActions` and `ConfirmDeletePanel` are already high.
  An alert holds a short message and at most one link or action. Keep values, code, inputs and rows of buttons out of it, and match the purpose to the outcome: creating something is `success`, not `warning`.
- `Badge`: a short status label.
- `Status`: a small coloured dot for a state; give it a `label` or put the state in text beside it.
- `Toast`, `ToastRegion`: transient notifications and the region that announces them.
- `ToastProvider`, `useToast`: a toast queue with auto-hide and a visible limit; call `useToast().show()` from any component.
- `Progress`, `Spinner`, `Skeleton`: determinate progress, indeterminate wait, and a loading placeholder.
- `StepList`: an ordered list of steps with a `pending`, `active`, `done` or `failed` status each; `labels` translates the status words.
- `Tooltip`: a short hint for a control.
- `ConfirmDeletePanel`: inline confirmation before a destructive action.
- `ErrorState`: an error message for a region that failed to load, with a retry button when `onRetry` is given.
- `LoadingState`: a spinner or skeleton for a loading region, with a hidden `label` in a status region and optional `delayMs`.
- `EmptyState`: what to show when a list or page has no data yet, with optional `icon`, `title` and `action`.

### forms

- `Field`, `FieldMessage`, `FieldMessages`: label, hint and error wiring around any control.
- `FormField`: `Field` plus a control that takes the result of react-hook-form's `register()`.
- `Combobox`: a text input that suggests options while the user types.
- `Input`, `Select`, `Textarea`, `Checkbox`, `Radio`, `RadioGroup`, `Switch`, `Range`, `ColorInput`, `FileInput`: form controls.
- `MarkdownEditor`: a Markdown text area with a roving-tabindex formatting toolbar, `Ctrl`/`Cmd` + `B`/`I`/`K` shortcuts, Write / Preview / Split modes, sanitised preview inside `Prose` (or custom `renderPreview`), and translatable `labels`.
- `ColorWheel`: related colours on an OKLCH hue circle; handles are `main`, `linked` (joined by a line) or `free`; `maxChroma` defaults to `'auto'` (rim fitted to the colours), `size="fluid"` fills the width up to 352 px; pair with a `ColorInput` per colour.
- `SwatchPicker`: one colour from a fixed palette, as native radios; options take `label`, `color` (any CSS background), `description` and `marked`.
- `NumberInput`: a number field with a `number | null` value and an optional `unit` suffix such as g or zł.
- `SearchInput`: a search field in a search landmark. `onSearch` fires after `debounceMs` (300) and on Enter; Escape and the clear button empty it. Pass `value` and `onValueChange` to control it from outside; forwards `ref` to the input.
- `PasswordInput`: a password field with a show and hide `ToggleButton` that keeps the caret. Set `autoComplete`.
- `DatePicker`, `TimePicker`: date and time entry.
- `Calendar`: a visible month grid that picks one day (`value`, `month`, `onValueChange`, `onMonthChange`, `min`, `max`, `locale`); full keyboard map.
- `Rating`: a star score as a radio group with arrow keys, or a `readOnly` image such as "4 out of 5".
- `SegmentedControl`: one choice from a few options shown side by side.
- `FilterGroup`: filter options where none may be selected, with a reset control; use `SegmentedControl` when one must always be chosen.
- `FilterBar`, `FilterRow`: filters above a list or table.
- `FormActions`: the submit and optional cancel row of a form.

### icons

- `IconProvider`: changes the icons of one part of an app (`icons`, a complete `IconSet`). Set the app's icons on `PurposeUIProvider`.

### layout

- `Page`: the page frame, with `Page.Content` and an optional `Page.Title`.
- `PageContainer`: the width and padding of page content.
- `PageHeader`: page title, optional `back` link, description and actions.
- `PageActions`: a row of page actions for the `PageHeader` `actions` slot. The first action (or the `PageActions.Item primary`) stays visible; the rest move into a "More" menu when the row is narrow. Warns in development when two actions are solid primary.
- `PrintOnly`, `ScreenOnly`: content shown only on the printed page, or only on screen. `Navbar`, `SideNav`, `Footer`, `PageActions` and toasts already hide when printing; add `data-print="hide"` to your own chrome.
- `Section`: a titled block of a page.
- `Hero`: the introduction at the top of a page, with optional media.
- `Card`: a framed repeated item.
- `Indicator`: a badge pinned to a corner of another element (`content`, `placement`, `label`, `hidden`).
- `Divider`: a separator between plain sections.
- `Disclosure`: content that opens and closes.
- `Carousel`: a row of items that snap into place, with previous and next buttons.
- `BottomSheet`: a panel that slides up on small screens.
- `PublicLayout`, `Navbar`, `Footer`: the application shell and its parts.

### navigation

- `Link`: a link to a page of the app with an optional `purpose`; with `asButton` and `square`, omits `children` to use the purpose's default icon.
- `BackLink`: a link to the parent page styled as a `back` button; `to` is required.
- `ExternalLink`: a link to another site; opens a new tab and says so in its accessible name. Needs no router.
- `PeriodNavigator`: previous and next buttons around a period `label` that is announced when it changes. The app computes the label.
- `SkipLink`: a link that shows on focus and jumps to `#main`. `PublicLayout` renders one.
- `Breadcrumbs`: a trail of links ending in the current page.
- `Tabs`: tabs that switch between panels on one page (`items` with `id`, `label`, `content`; controlled `value`). Use `SegmentedControl` to change a value in place.
- `Menu`, `MenuItem`, `MenuButton`, `MenuTitle`, `MenuNavLink`: vertical menus.
- `SideNav`, `SideNavSection`, `SideNavGroup`, `SideNavLink`: sidebar navigation for docs or settings pages, with an optional labelled second level; below `lg` it is a button that opens a drawer. `open` and `onOpenChange` control the drawer from a button elsewhere.
- `Dock`: bottom navigation bar of icon and label links for the main sections of an app on a phone.
- `Dropdown`: a menu that opens from a trigger.
- `NavMenu`, `NavMenuItem`, `NavMenuColumn`: site navigation.
- `Pagination`: previous and next buttons with the page status for a paged list.
- `LanguageSwitcher`: a language choice for the navbar (dropdown, `nav` item or `column`); the app changes and stores the language in `onSelect`.

### overlays

- `ModalWindow`, `NativeDialog`: dialogs (`size`: `sm`, `md`, `lg`); control with `open` or an `api` ref.
- `ConfirmDialog`: a modal question before a step (`open`, `purpose`: `confirm`, `proceed` or `delete`, optional `error`, `onConfirm` may return a promise, `onCancel`). Prefer it to building a dialog by hand.
- `UnsavedChangesGuard`: warns before leaving with unsaved changes (`when`, and a router `blocker` such as `useBlocker(when)`).
- `Drawer`: side panel for navigation or filters, controlled with `open` and `onOpenChange` (`side`: `start`, `end`).
- `ConsentBanner`, `ConsentSettings`: cookie consent.
- `Popover`: help text or a short form in a panel that opens from a button; use `Dropdown` for a menu.

### provider

- `PurposeUIProvider`: the app's root setup. `icons` is required (a complete `IconSet`, declared outside render). Pass `router={reactRouter}` on React Router, and `colorScheme={{ palette, storageKey }}` to keep a visitor's light, dark or system choice; `useColorScheme` reads and sets it for a control of your own.

### react-router

- `ReactRouterProvider`: for a part of an app that runs on React Router, so links, active states, the `SideNav` drawer and the `PublicLayout` outlet use the router.

### theming

- `ThemeSettings`: controlled form for a user's own theme (base colour, harmony, radius, contrast); pair it with `useStoredTheme`, see `purpose-ui-theming`.
- `ColorSchemeOptions`: light, dark and system choice as a `NavMenuColumn`, applied to `<html data-theme>`. It uses the `colorScheme` of `PurposeUIProvider`, or its own `palette` and `storageKey` (both or neither).

### typography

- `Heading`: headings; use it instead of `<h1>`-`<h4>`.
- `Paragraph`: body text.
- `Prose`: long-form rich text.
- `Markdown`: renders plain CommonMark + GFM Markdown safely inside `Prose` without raw HTML injection or unsafe links.
- `Kbd`: one keyboard key in a shortcut hint (`<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>`); `size` from `xs` to `lg`.

### Other subpaths

- `tabler-icons`: `tablerIcons`, the set the components are designed with. Install `react-icons` to use it. Replace single icons with `{ ...tablerIcons, trash: TbTrashFilled }`. For your own `icon` props, import from `react-icons/tb` by name, never `import * as`.
- An own set: it needs no `react-icons`. Type it as `IconSet` (exported by `icons` with `IconName` and `IconComponent`), so a missing name fails the type check. Each component takes `className`, `width`, `height` and `aria-hidden` and applies them to its SVG; the library sets the size. Draw arrows for left-to-right text (the library mirrors the purpose arrows) on a square 24-unit grid.
- `theme-generator`: the theme config schema and `themeCss` for building palettes in code; see `purpose-ui-theming`.
- `theming`: `useStoredTheme`, `applyTheme` and stored themes for palettes users pick at runtime; see `purpose-ui-theming`.

## Missing component

If no component fits, do not work around it with raw markup or local copies. Add the component to [ksojecki/purpose-ui](https://github.com/ksojecki/purpose-ui) first (an issue or a PR to `main`), then use the release that has it.
