# @ksojecki/purpose-ui

## 0.32.1

### Patch Changes

- 1aaa819: Disable `Calendar` month navigation buttons at `min`/`max` boundary months and keep `TimePicker` hour selection as a draft until a minute is chosen (discarding it on close).

## 0.32.0

### Minor Changes

- a59ec26: Add `MarkdownEditor` to `@ksojecki/purpose-ui/forms` and `Markdown` to `@ksojecki/purpose-ui/typography`, along with formatting icons in `IconName` and `tablerIcons`.
- 604ce3e: Extend `DataTable` with multi-row column inference, header and label translation hooks (`getHeader`, `labels`, `locale`), vertical scrolling with sticky headers and fixed-height row virtualisation (`scroll="vertical"`, `maxHeight`), controlled column reordering (`columnOrder`, `onColumnOrderChange`, `reorderable: false`), and optional uncontrolled client-side sorting (`sortMode="client"`, `defaultSort`, `compare`, `sortValue`).

## 0.31.0

### Minor Changes

- 27e0342: **BREAKING:** when you upgrade:

  1. Wrap the app root, above error boundaries, in `PurposeUIProvider`.
  2. Install `react-icons` (`pnpm add react-icons`) to use `tablerIcons`, or pass a set of your own.
  3. Change icon imports from `@ksojecki/purpose-ui/icons` to `react-icons/tb`, and `IconType` to `react-icons`. These imports need `react-icons` installed.

  ```tsx
  import { PurposeUIProvider } from '@ksojecki/purpose-ui/provider';
  import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';

  <PurposeUIProvider icons={tablerIcons}>
    <App />
  </PurposeUIProvider>;
  ```

  The month arrows of `Calendar` and `DatePicker` now come from the set too. With `tablerIcons` they are chevrons like those of `Pagination`; `DatePicker` showed filled triangles before.

  A component that draws a built-in icon throws without the provider. The type check does not report the missing provider.

  `IconProvider` from `@ksojecki/purpose-ui/icons` sets the icons too, for a whole app or a part of it.

  The new `@ksojecki/purpose-ui/tabler-icons` subpath exports `tablerIcons`, the icons the components drew before. `react-icons` is now an optional peer that only this subpath imports.

- 9246848: New `PurposeUIProvider` in `@ksojecki/purpose-ui/provider` sets up an app's icons, router and colour scheme in one place. Only `icons` is required:

  ```tsx
  import { PurposeUIProvider } from '@ksojecki/purpose-ui/provider';
  import { reactRouter } from '@ksojecki/purpose-ui/react-router';
  import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';

  <PurposeUIProvider
    colorScheme={{ palette: 'ocean', storageKey: 'my-app-theme' }}
    icons={tablerIcons}
    router={reactRouter}
  >
    <App />
  </PurposeUIProvider>;
  ```

  - `colorScheme` applies the visitor's stored light, dark or system choice on every page. `useColorScheme` reads and sets it.
  - `ColorSchemeOptions` uses the provider's `colorScheme` when you leave out `palette` and `storageKey`. With both props it works as before, and now also follows a choice made in another tab. `ColorSchemeOptionsProps` is now a type instead of an interface.
  - `theme-init.js` accepts `data-palette` and then applies a stored light or dark choice before first paint.

  `IconProvider` and `ReactRouterProvider` stay, for changing one setting in part of an app.

- 5673b07: Drop the `cally` dependency by backing `DatePicker` with `Calendar` in a native popover, deriving the default first day of the week from `Intl.Locale`, and painting selected calendar days and time cells with `.purpose-picker-selected` (accent fill and Tactile raised shadow). Redesign `TimePicker` with side-by-side scrollable hour and minute columns, `min`, `minuteStep`, and roving-tabindex keyboard navigation. Add viewport-edge flip fallbacks to `Dropdown`.

## 0.30.1

### Patch Changes

- 182e347: Importing one component no longer bundles the full Tabler icon set or, unless you use `ColorWheel` or the theme code, culori. `Button` now adds about 8 kB of `react-icons` before minification, down from 4.6 MB, and `Input` no longer adds 84 kB of culori. You do not need to change any imports.

## 0.30.0

### Minor Changes

- 8eaeeb3: **BREAKING:** if your app uses React Router, wrap it in `ReactRouterProvider` when you upgrade:

  ```tsx
  import { ReactRouterProvider } from '@ksojecki/purpose-ui/react-router';

  <ReactRouterProvider>
    <RouterProvider router={router} />
  </ReactRouterProvider>;
  ```

  Without the provider every link loads a new page and `PublicLayout` renders no child route. The build and the type check do not report the missing provider.

  `navigation`, `layout` and `overlays` now build and render without `react-router`, with plain anchors as links. Only the new `@ksojecki/purpose-ui/react-router` subpath imports it. `PublicLayout` has a new `page` prop for the main content of an app without a router outlet.

## 0.29.0

### Minor Changes

- cc900ba: Add `LineChart` in the new `@ksojecki/purpose-ui/charts` subpath: named series as lines or points, a linear or log y axis, keyboard support and a hidden data table. `charts` needs `recharts` ^3.11.3, a new optional peer dependency. `Legend` labels now truncate at 375px instead of scrolling the page sideways.

### Patch Changes

- 487845d: Layer the default `:focus-visible` rule in `theme.css` inside `@layer utilities` with `:where(...)` so Tailwind `focus-visible:outline-*` utilities and unlayered app overrides (such as inset focus rings on edge-to-edge widgets) take effect instead of being overridden.

## 0.28.1

### Patch Changes

- c95632f: Pad scrolling containers in `FilterRow`, `TimePicker`, `Carousel`, and extra-small `Table` wrappers with matching negative margins so outer focus rings are not clipped.

## 0.28.0

### Minor Changes

- 411dfd7: Add expandable tree rows (`getSubRows`, `expanded`, `onExpandedChange`, `defaultExpanded`, `labels`) and `hideHeader` to `DataTable`.

## 0.27.0

### Minor Changes

- a7eb994: Redesign `Footer` as a quiet, `PageContainer`-aligned bar with an optional `width` prop (forwarded from `PublicLayout`), muted links and actions, and left-aligned `sections` columns above a hairline bottom bar.

### Patch Changes

- 0a1c1d0: Drop bottom padding on `Field`'s `fieldset` so buttons in `items-end` rows align with adjacent labelled controls.
- bf33e86: Rewrite the README intro with screenshots and a short list of reasons to use the library.
- 8fd0f0b: Hide the native WebKit search cancel button and decoration on `SearchInput`, and ignore `Enter` and `Escape` shortcuts while an IME composition is active.

## 0.26.0

### Minor Changes

- d36587f: Add `CopyField` to `@ksojecki/purpose-ui/data`: a labelled, read-only value with a copy button for tokens, keys, IDs and links. The value is monospace and wraps, so a long token is never cut off. To show a secret once, put it in a `ModalWindow` with a soft warning `Alert`.

  Text in a high emphasis `Alert` is readable again. `Paragraph` no longer sets its own text colour: the default tone uses its container's colour and `muted` shows that colour at 70%. On the page nothing changes. Inside a coloured surface, such as a solid alert, the paragraph now matches the surface's text. Bare ghost buttons, such as `dismiss`, take a solid alert's content colour at rest and on hover.

## 0.25.1

### Patch Changes

- e9d714c: Switch all semantic theme tokens to a monochrome palette in `@media print`, set `10pt` base print typography with `1.5cm` page margins and clean page-break rules, drop `PageContainer` width caps on print, and hide non-document chrome in the docs site.

## 0.25.0

### Minor Changes

- b0c1ecf: Add ergonomic props across form, feedback, layout, navigation, and overlay components:

  - `SearchInput`: optional controlled `value` and `onValueChange`, plus `ref` forwarding to the input.
  - `ConfirmDialog`: optional `error` alert rendered below the body.
  - `ModalWindow`: optional controlled `open` prop alongside `api`.
  - `FormActions`: make `onCancel` and `cancelLabel` optional for submit-only forms.
  - `EmptyState`: optional decorative `icon` prop above the title.
  - `FileInput`: optional `clearOnSelect` prop to reset the native input after `onChange`.
  - `PageHeader`: optional `back` slot that shares a top row with `actions` on small screens.
  - `LoadingState`: optional `delayMs` prop to avoid flashing on fast loads.
  - `Link`: render the purpose's default icon when `asButton` and `square` are set without `children`.

## 0.24.0

### Minor Changes

- b6b1db8: Add an optional `requirements` prop to `FileInput` to show accepted file formats and size limits inside the drop zone (wired into `aria-describedby`), and replace the dashed border with a solid bordered well matching Purpose UI's input depth.

## 0.23.0

### Minor Changes

- eb91c04: Removes the six buttons deprecated in 0.20: `BackButton`, `CloseButton`, `PrintButton`, `RefreshButton`, `RetryButton` and `ShareButton`. Each one has a replacement:

  - `BackButton`: `useGoBack` with a `Button` that has `icon` and `purpose="back"`. Use `BackLink` when the parent route is known.
  - `CloseButton`: `IconButton` with `label="Close"` and `purpose="dismiss"`.
  - `PrintButton`: `usePrint` with a `utility` `Button`.
  - `RefreshButton`: a `Button` with `purpose="utility"` and a refresh icon.
  - `RetryButton`: a `Button` with `icon` and `purpose="retry"`.
  - `ShareButton`: `useShare` with a `utility` `Button`.

- eb91c04: Breaking: the `budget`, `traffic` and `roadsign` palettes are removed. They were app palettes, so the library no longer ships them. In their place it ships `ocean` (teal and blue), `forest` (green) and `ember` (orange and red), generated with `purpose-ui-theme`. `generic` stays. Import one with `@ksojecki/purpose-ui/styles/ocean.css` (or `forest`, `ember`), or see the theming guide for a custom palette.

  To keep one of the removed palettes, generate it again from its old seeds. The seeds are the light `--color-primary`, `--color-secondary`, `--color-accent` and `--color-neutral` values in the removed file, which you can read with `git show 6b414a9:themes/budget.css`. Write them to a `purpose-ui.theme.json` in your app, keeping the old name in `name`, then run:

  ```sh
  npx purpose-ui-theme build purpose-ui.theme.json -o src/budget.theme.css
  ```

  Import `src/budget.theme.css` in place of `styles/budget.css`, using the composed setup in the theming guide. The output is close to the old palette but not identical, because the generator derives the other tokens. The old names are no longer reserved, so the config can keep them.

## 0.22.0

### Minor Changes

- 060c23b: `SideNav` takes `open` and `onOpenChange` to control its drawer from a button elsewhere, and `openLabel` is now optional: without it no button is rendered. Without `open`, the drawer keeps its own state as before.

  `Navbar` takes a `start` slot, rendered before the brand link. It no longer renders an empty inline navigation landmark when it has no `items`.

- 6794b93: `Page.Title` is optional. A `Page` with only `Page.Content` keeps the same frame, padding and spacing as a titled page, but renders no level-1 heading, so add one in the content if the page needs one.

### Patch Changes

- 07c98db: The `SideNav` drawer now has square corners and sits flush against the left edge of the screen.

## 0.21.0

### Minor Changes

- c39ccae: `Navbar` links now sit next to the brand, with a 32px gap, and `end` controls stay at the right edge. Apps that relied on right-aligned links will see them move left.

  Links that are not the current page use muted navbar text. The current link uses full navbar text on a lighter tint, without a border. The brand link is weight 500 and the mobile menu icon is 20px.

  Theme authors with a pinned `--navbar-content` override should check its contrast on `--navbar-bg`, since muted links use 82% of that colour.

## 0.20.0

### Minor Changes

- 05516c3: Intent behaviour is now available as hooks, so a menu item or a dock entry can share, copy or download like the buttons do.

  - `Button` takes `icon`. Write `icon` alone to use the purpose's default icon, the one `IconButton` shows, or pass an element.
  - New hooks in `actions`: `useGoBack`, `usePrint`, `useShare`, `useCopy` and `useDownload`. `useShare`, `useCopy` and `useDownload` return `liveRegion`, which announces the result; render it once.
  - `CopyButton` takes `iconOnly`, `emphasis` and the button `size` scale. It stays icon-only by default; `iconOnly={false}` shows the label.
  - Deprecated, removed in the next breaking release:
    - `CloseButton`: use `<IconButton label="Close" purpose="dismiss" />`.
    - `RetryButton`: use `<Button icon purpose="retry">Retry</Button>`.
    - `RefreshButton`: use `<Button icon={<TbRefresh />} purpose="utility">Refresh</Button>`.
    - `BackButton`: use `useGoBack` with `<Button icon purpose="back">`.
    - `PrintButton`: use `usePrint` with a `utility` `Button`.
    - `ShareButton`: use `useShare` with a `utility` `Button`.
  - `ModalWindow`, `Drawer` and `ErrorState` no longer use the deprecated buttons. They look and behave as before.

## 0.19.0

### Minor Changes

- a792340: Remove the props deprecated by the purpose model. This breaks code that still passes them; each removal and its replacement:

  - `Button`, `IconButton`, `ExpandToggle`: `tone` and `variant` are gone. Use `purpose` and `emphasis` (`variant="solid"` is `emphasis="high"`, `variant="soft"` is `emphasis="normal"`). `tone="accent"` is gone with them.
  - `Link`: `tone` and `variant` are gone. A text link uses the primary link ink; a button link takes `purpose` and `emphasis`.
  - `Dropdown`, `Popover`: `triggerTone` is gone. Use `triggerPurpose="dismiss"` for a ghost trigger and `triggerPurpose="neutral"` for the default one.
  - `Alert`: `variant` is gone. Use `emphasis="high"` for `solid` and `emphasis="normal"` for `soft`.
  - `NewButton`, `EditButton`, `DeleteButton` are gone. Use `IconButton` with `purpose="create"`, `"edit"` or `"delete"`; it shows the same icon.
  - `ButtonTone`, `ButtonVariant`, `LinkTone`, `AlertVariant` and `resolveButtonStyle` are no longer exported.

  Library components look the same as before. The Button page has a migration table.

## 0.18.0

### Minor Changes

- 6c27384: Animate exits as well as entries. Drawer slides its panel back out and fades its backdrop, and its start side follows `dir="rtl"`. ToastProvider plays an exit before it removes a toast: the toast fades, then the stack closes up. Popover, Dropdown and the desktop NavMenu panels grow from 98% as they open. The Combobox list pops in, the Tabs panel and the expanded BottomSheet body fade in, ConsentBanner slides up, ConfirmDeletePanel fades in and CopyButton pops in its result icon.

  `theme.css` adds `--motion-ease-exit` and the `animate-pop-in` and `animate-toast-out` utilities. Reduced motion turns all of it off.

  `ToastRegion` now sits at `z-[1100]`, so toasts no longer render behind positioned page content. The Drawer backdrop takes `--overlay-backdrop`, like the other overlays.

## 0.17.0

### Minor Changes

- 9ab71f2: Add `ColorSchemeOptions` to `@ksojecki/purpose-ui/theming`: a light, dark and system choice for a settings menu that stores the choice under the app's key and sets `<html data-theme>`, with `readStoredColorScheme`, `storeColorScheme` and `applyColorScheme`. Add `LanguageSwitcher` to `@ksojecki/purpose-ui/navigation`: a controlled language choice for the navbar as a dropdown, a megamenu item or a column. Both take every label as a prop.

## 0.16.0

### Minor Changes

- 94b314f: Tactile polish. Menus, popovers and dialogs have a 1px top highlight and a short sheen in place of a full-height gradient, so long menus no longer have a lighter top in dark. A new Tactile token, `choice-cap`, makes the Switch and Range knobs light caps in both schemes: the Switch track fills with the role colour when on and shows `base-200` when off, and the selected SegmentedControl option takes the Tactile highlight and, in dark, sits a little lighter than its track. An override of `0` keeps the Default colours.

  In both styles, the Switch knob is centred: daisyUI's 2.5px padding at `toggle-sm` is rounded to 3px, so the knob is 1px smaller and the switch 1px narrower. In Tactile its recess and sheen are even top to bottom. SegmentedControl options now use the track's corner radius minus the 3px inset, so the corners are concentric, and elements with `tabindex="-1"` (page containers, skip-link targets, Drawer panels) no longer draw a focus ring when a script or a tap moves focus to them.

## 0.15.0

### Minor Changes

- 562ced7: In Tactile, Range is a round knob on a narrow recessed groove, and the fill runs inside the groove up to the knob. Default keeps daisyUI's slider. A new theme token, `range-knob`, switches the shape: Tactile sets it to `1`, and an override of `0` keeps the Default slider in a Tactile theme. `Range` now adds the `purpose-range` class and sets `--range-ratio` inline; a raw daisyUI `.range` keeps its look in both styles.
- e93f8e6: Tactile now draws depth the same way across components. Framed Section, framed PageHeader and bordered Disclosure share the Card panel depth. Popover, the Combobox list, ModalWindow, Drawer, BottomSheet, ConsentBanner and Toast share the Dropdown overlay depth. The active Menu row is recessed like the current navbar link, the selected Calendar day is raised like the Switch thumb, Range and Progress tracks are recessed, Kbd is a small raised cap, and the brand Navbar takes the navbar depth. Light Tactile fields and unchecked choice controls have a slightly deeper recess.

  Default changes in a few places, all toward the shared theme tokens:

  - Framed Section, framed PageHeader and bordered Disclosure use the Card shadow (`--paper-shadow`) in place of `--elevation-1`.
  - FloatingActionButton casts `--elevation-3`. Its `shadow-lg` never applied before.
  - Drawer, BottomSheet and ConsentBanner use `--elevation-3` in place of Tailwind's `shadow-xl` and `shadow-lg`, and Toast gains `--elevation-3`.
  - The ColorWheel handle uses `--elevation-2` in place of `shadow`.
  - Footer has a hairline top border in place of an inner shadow.

  No props, exports, theme tokens or theme config fields change.

## 0.14.0

### Minor Changes

- 3d7ca22: Make Tactile depth visible in dark: panels and cards get a faint light rim, and recessed fields, tracks and the current navbar tab sit deeper. Filled Tactile actions now lift on hover through the new `action-hover-shadow` override token. The DataTable frame takes the box radius. Default themes look the same.
- f3dec6d: Add the optional Tactile theme style for raised actions, recessed controls and deeper panel shadows in light and dark. Existing configs keep the Default style.

### Patch Changes

- a213d27: Draw the Tactile button gradient on the border. The border is lighter at the top, matches the fill halfway down and darkens at the bottom.

## 0.13.0

### Minor Changes

- cfa5c45: Replace the paper style with a new default style. Every component looks different after the upgrade:

  - The page background is `base-100`. Cards, framed sections, popovers, menus and table rows are separated by a new `--hairline` token instead of a grey canvas.
  - Inter replaces Karla. The `--font-karla` property is gone; use `--font-sans`.
  - Buttons have medium weight. Solid buttons get a faint highlight and shadow. Resting soft buttons have no border. Default-tone buttons have a hairline edge, and a pressed one keeps the 3:1 control border.
  - Corners are larger (the `soft` radius preset is now 0.5rem for fields and 0.75rem for boxes). Badges are pills. Menu items have a small gap between them, and vertical menus fill their panel.
  - The navbar has no texture and a hairline below. A new `plain` navbar style takes the page colours. It is the default for generated themes and the `generic` palette; `light` and `strong` stay available, and `budget`, `traffic` and `roadsign` keep strong bars. Pass `navbar: "strong"` to keep a dark bar in a generated theme. `ThemeSettings` shows a navbar choice when `labels.navbar` and `labels.navbars` are set.
  - Generated and built-in palettes use softer shadows, and `--surface-highlight` is `transparent`.

  `Alert` now shows a purpose icon and is soft by default. Pass `emphasis="high"` for a solid alert, `icon` to replace the icon, or `icon={false}` to remove it. `variant` is deprecated: `solid` is `high` and `soft` is `normal`. `Toast` and the error alerts of `FormActions` and `ConfirmDeletePanel` stay solid. An app that relied on the solid default for an inline alert passes `emphasis="high"`.

- 08e72c0: Restyle `SideNav`: section titles use the heading colour in sentence case, the section rails are gone, and the current link shows a short gutter marker with primary text instead of a tinted fill. Add `SideNavGroup` for a labelled second level inside a section.

### Patch Changes

- 3a34290: Style inline `code` in running text: a size smaller than the text, on a faint tint with a hairline border. Where the browser supports `text-box`, the chip is trimmed to the letters so it sits centred on the line in any monospace font. Long identifiers wrap instead of making a narrow column scroll sideways. Code blocks keep their own styles.
- e94e87e: `SkipLink` focuses its target on click instead of relying on the `#main` fragment. On a page with `<base href="/">` the fragment resolved to `/#main` and left the current route. Modified clicks and a missing target still use the `href`.

## 0.12.0

### Minor Changes

- 899bc44: Add one component per action that brings behaviour: `PrintButton`, `DownloadButton`, `ExportMenu`, `ShareButton`, `RefreshButton`, `RetryButton`, `BackButton`, `CloseButton`, `ToggleButton` and, in `navigation`, `BackLink`. `ModalWindow` and `Drawer` now render their close control with `CloseButton`. `EditButton`, `DeleteButton` and `NewButton` are deprecated in favour of `IconButton` with a `purpose`.
- 13f0f22: Ship `catalog.json`, a list of every exported component with its export group, intents, accepted purposes and required props, built from the new `@intent` JSDoc tag. Add `purpose-ui-skills catalog [--intent <text>]` to print it, and an "I want to" table at the top of the `purpose-ui` usage skill.
- 2d8a0ed: Add `PeriodNavigator`, `SkipLink` and `ExternalLink` to `navigation`, and `PageActions`, `PrintOnly` and `ScreenOnly` to `layout`. `PublicLayout` renders a skip link and gives its `<main>` the id `main`. `theme.css` gains print styles: printed pages drop the navbar, side navigation, footer, page actions and toasts, and use black text on white in every palette.
- b1445ab: Add `SearchInput` and `PasswordInput` to `forms`. `SearchInput` debounces `onSearch`, clears on Escape and sits in a search landmark. `PasswordInput` shows and hides the password and keeps the caret.
- b52ebe8: Add `ErrorState` and `LoadingState` to `feedback`, `ConfirmDialog` and `UnsavedChangesGuard` to `overlays`, and `Amount` and `Delta` to `data`. `Metric` takes a `delta`.

  `Metric` colours its `tone` value with the role ink (`--color-<role>-ink`) instead of the role fill, so the text meets the contrast target on pale palettes. The colour changes: ink is darker than the fill on light palettes and lighter on dark ones.

- ff0cf9c: `NewButton` is now a soft secondary button, the same as `IconButton purpose="create"`. It was soft primary. Pass `tone="primary"` to keep the old look. `EditButton` and `DeleteButton` take their colour from the `edit` and `delete` purposes and look the same as before.

  A ghost button stays solid unless you set `variant`, on every action component, not only the icon wrappers.

  The Theming guide and the usage skill describe what each colour role means and allow one solid primary action per page header, form or dialog.

- 02b0d0c: Action purposes cover more intents. `ActionPurpose` gains `proceed` (a forward step, solid primary), `back` (default tone), `dismiss` (ghost), `retry`, `utility` and `toggle` (soft neutral). `retry` is neutral, so a retry button no longer needs the error colour.

  `Button`, `IconButton`, `ExpandToggle` and `Link asButton` take `emphasis`: `high` is solid, `normal` is soft and `low` has no fill and shows the role's ink as text. `Button` and `IconButton` take `pressed` for the `toggle` purpose, which sets `aria-pressed` and renders solid while pressed.

  `IconButton` shows a default icon for `save`, `confirm`, `proceed`, `create`, `edit`, `retry`, `delete`, `cancel`, `back` and `dismiss`, so `icon` is optional for them. Its props are a union: `utility`, `toggle`, `neutral` and no purpose still need an `icon`. The `back` and `proceed` arrows turn around in right-to-left text.

  A text `Link` always uses the primary link ink, whatever `purpose` it gets.

  `tone` and `variant` on these components are deprecated and keep working. Use `purpose` and `emphasis` instead; a later release removes them.

### Patch Changes

- cf7a3fb: Hide the icon of the intent actions (`PrintButton`, `DownloadButton`, `ShareButton`, `RefreshButton`, `RetryButton`, `BackButton`, `CloseButton`, `ToggleButton`) from assistive technology, so a screen reader reads the label without announcing a graphic.
- 8f1f513: Describe `Status` `size` and the `Carousel` button labels in the props tables, and drop the backticks from the `Rating` `value` description, which the tables show literally.

## 0.11.0

### Minor Changes

- f9682a5: Add `Calendar` to `forms`: a visible month grid that picks one day, with arrow, Home, End, PageUp and PageDown keys.
- 6d9a386: Add `Carousel` to `layout`: a scroll-snap row of items with previous and next buttons that scroll by one item. The region takes its name from `label`, and scrolling does not animate when the user prefers reduced motion.
- 990fb81: Add `Dock`, a bottom navigation bar of router links with icons and labels. The link that matches the route gets `aria-current="page"`.
- ed98c06: Add `Drawer` to `overlays`, a side panel on the native dialog element. It slides in from `side` (`start` or `end`) and closes with Escape, its close button or a click on the backdrop.
- b06f8a0: Add `FilterGroup` to `forms`: filter options with no required selection and a reset control.
- 30b03fc: Add `Hero`, the introduction at the top of a page with a title, supporting content and an optional media slot.
- 4831b78: Add `Indicator` to `layout`. It pins a badge with a count or marker to a corner of another element, with an optional accessible `label`.
- 0145b09: Add `Rating` to `forms`: a star score as a radio group with arrow-key selection, or a read-only image named "4 out of 5".
- d350367: Add `Status`, a small coloured dot for a state, to `@ksojecki/purpose-ui/feedback`. It takes `purpose` and `size`. With `label` it is an image with that name; without it the dot is hidden from assistive technology.
- 4af1f58: Add `Timeline` to `@ksojecki/purpose-ui/data`: events in order with connectors, vertical or horizontal, with a per-item `purpose` and `status` text.
- 3d6cccd: Add `FloatingActionButton` to `@ksojecki/purpose-ui/actions`. It is an icon-only button fixed to a viewport corner, with a required `label`, a `purpose` and a `placement`.

## 0.10.0

### Minor Changes

- 4bb6a1d: Generated themes can show primary and secondary in more of the layout.

  - `navbarColor`: `neutral` (the default), `primary` or `secondary`.
    - A strong navbar takes that colour near its own lightness, darkened only as far as the navbar text needs. A light navbar takes a pale tint.
    - Muted seeds are lifted to a visible chroma.
  - `headingColor`: `neutral` (the default), `primary` or `secondary`. It sets the new `--heading-ink` and `--nav-marker` tokens, which colour `Section` titles, `PageHeader` eyebrows, `SideNavSection` titles and the current `SideNavLink` marker.
    - Palettes that leave these tokens out, including the built-in ones, look as before.
  - The theme generator has "Navbar colour" and "Heading colour" controls.

## 0.9.0

### Minor Changes

- 6e6d8a6: Theme configs take `navbar: "strong" | "light"`. `strong` is the default and keeps the dark navbar. `light` gives a pale navbar with dark text, and in the dark scheme a navbar just above the page background. The generator has a Navbar control for it, and `theme-config.schema.json` lists the field.

  `SegmentedControl` is now as tall as a `Button` of the same `size`, so it lines up with inputs and buttons in a toolbar. Every size gets shorter by 6 px.

  Focused controls on the navbar are outlined in `--navbar-content` instead of the primary ring, so focus stays visible on a strong or light navbar. Menus opened from the navbar keep the primary ring.

## 0.8.0

### Minor Changes

- 3c7f691: Secondary, accent and neutral now show up in components, and the theme generator page is simpler.

  - New tokens in every palette and generated theme: `--color-<role>-ink` (role colour as text that meets the contrast target on base-100, base-200 and the soft fill), `--chart-1` to `--chart-6` with `--chart-<n>-content`, and the `--role-soft-share` and `--highlight-share` mix ratios. `theme.css` computes `--color-<role>-soft` and `--color-highlight` from them.
  - Theme configs take `tint` (0 to 100, default 25): how much of the neutral hue the surfaces and the navbar take. `ThemeSettings` shows a Tint slider when `labels.tint` is set.
  - Generated themes: secondary is calmer and accent stronger than primary; dark fills keep a lighter seed lighter; the navbar follows neutral, not primary.
  - `create` buttons are soft secondary. `Button` and `Link` take `tone="accent"`. `Badge` takes `purpose="tag"` (secondary) and `purpose="highlight"` (accent). Checked checkboxes, Progress without a purpose, the active StepList step and the selected DatePicker day use accent; the checked Switch knob and Radio dot use the accent ink, which stays visible on white with a pale accent. Soft buttons and badges, links, the selected tab, and the active Menu and SideNav items use the role `ink` and `soft` tokens. Legend items without a colour and Avatar fallbacks use the chart colours.
  - Pressed soft buttons (`aria-pressed="true"` or `.btn-active`) are filled instead of keeping the soft fill under white text.
  - The contrast report also checks selected text on `--color-highlight`, and the generator lowers `--highlight-share` until it passes, using the final colours when a theme overrides accent, base-100 or base-content. Soft and highlight pairs are measured on the unrounded mix; a share given as an alias is followed, and one that is not a plain percentage fails. A highlight that comes out the same as base-100 fails, because the selection would not show.
  - Rebuild CSS made with `purpose-ui-theme build` so it has the new tokens; older generated files fall back to the role colours.
  - Docs: the theme generator has a toolbar, one control rail (harmony diagrams, Lightness, Vividness and Tint, seed swatches with link toggles) and Budget, Workspace and Tokens previews with a Show roles switch. The contrast report opens from the toolbar status; downloads, loading and the CLI snippet are in the Export menu.

## 0.7.1

### Patch Changes

- d1f8796: Publish the 0.7.0 changes: 0.7.0 was versioned but never reached npm, because the release gate did not recognise the Version packages merge. 0.7.1 ships the colour wheel touch, gamut outline and harmony linking work from 0.7.0, with no library changes of its own.

## 0.7.0

### Minor Changes

- 63fb5d6: `ColorWheel` works better on touch screens and shows the sRGB gamut clearly.

  - The area outside the sRGB gamut is a flat surface with an outline on the edge, instead of faded clamped colours.
  - `maxChroma` accepts `'auto'`, now the default: the rim fits the handles and the sRGB gamut at their lightness, and stays put during a drag. Pass `maxChroma={0.2}` for the old fixed rim.
  - Each handle has a touch target at least 44 px across. A press inside a target grabs that handle, the main one first. A press away from every handle moves the main handle, not the nearest one.
  - Handles on the same point are drawn side by side, so each can be seen and dragged.
  - `size="fluid"` fills the container's width up to 352 px.

  Theme generator: dragging a linked handle turns the whole harmony instead of pinning the seed. Secondary, accent and neutral get a link toggle, and typing a colour into a linked seed shows a notice with Undo.

## 0.6.0

### Minor Changes

- 2ec5749: Add `ColorWheel` to `@ksojecki/purpose-ui/forms`: an OKLCH hue circle with draggable, keyboard-operable handles for picking related colours. The theme generator now keeps its preview on screen beside the controls, groups the controls in tabs and edits the harmony on the wheel.

### Patch Changes

- 2ec5749: Draw the `ColorWheel` canvas at the screen's pixel ratio (up to 2×) so it stays sharp on HiDPI displays. In the theme generator, make the sample navbar inert so its brand link no longer drops the share hash, and keep focused controls below the sticky preview on small screens.

## 0.5.0

### Minor Changes

- 7865608: Ship agent skills with the package. `skills/purpose-ui` and `skills/purpose-ui-theming` describe the components, `purpose` values, layout and theming; the new `purpose-ui-skills sync` command copies them into a consumer repository and `sync --check` fails when the copies are stale. The repository is also a Claude Code and Devin plugin. No component API changes.
- 7865608: Add `Breadcrumbs` to `@ksojecki/purpose-ui/navigation`. Pass `items` (`{ label, to? }`) from the top level to the current page; earlier items render as router links and the last one as text with `aria-current="page"`, inside a `<nav>` named by `label` (default "Breadcrumb").
- 7865608: Add `Combobox` to `@ksojecki/purpose-ui/forms`: a text input that suggests options while the user types, with keyboard navigation, option groups, and loading and empty states.
- 7865608: Add `CopyButton` to `@ksojecki/purpose-ui/actions`. It copies `value` to the clipboard, shows a check or cross icon for two seconds and announces `copiedLabel` or `failedLabel` in a status message. `onCopyResult` reports the result.
- 7865608: Add sorting to `DataTable`. Columns with `sortable` get a header button when the table has `onSortChange`, and the column named by `sort` gets `aria-sort`. The table renders `rows` in the order you pass them.
- 7865608: Add `DescriptionList` to `@ksojecki/purpose-ui/data`. It renders term and description pairs in a `<dl>`, with terms in a column beside their descriptions from the `sm` breakpoint, or always stacked with `layout="stacked"`.
- 7865608: Add `ExpandToggle` to `@ksojecki/purpose-ui/actions`: a chevron button with `aria-expanded` and `aria-controls` that calls `onExpandedChange(next)`. It is icon-only, with `label` as its name and tooltip, unless `showLabel` is set. The chevron turns when expanded and does not animate when the user prefers reduced motion.
- 7865608: Add `Kbd` to `@ksojecki/purpose-ui/typography`. It shows one keyboard key as a daisyUI key cap in a native `<kbd>`, with `size` from `xs` to `lg`.
- 7865608: Add `Legend` to `@ksojecki/purpose-ui/data`. It is a key for a chart or map. Each item has a `label`, a `color` dot or custom `swatch`, an optional `value`, and an optional `share` that shows a percentage and a share bar.
- 7865608: Add `NumberInput` to `@ksojecki/purpose-ui/forms`. It is a number field controlled with `value: number | null` and `onValueChange`. An empty field reports `null`, and `unit` shows a suffix such as "g" or "zł" inside the field.
- 7865608: Make `react-router` an optional peer dependency. Apps that import only `actions`, `data`, `feedback`, `forms`, `icons` and `typography` no longer need to install it; `layout`, `navigation` and `overlays` still do. README, Get started and the `purpose-ui` agent skill say when to install it.

  Upgrade note: npm and pnpm no longer install `react-router` automatically. If your app imports from `layout`, `navigation` or `overlays` and does not list `react-router` in its own `package.json`, add it (`pnpm add react-router`) before upgrading.

- 7865608: Add `Pagination` to `@ksojecki/purpose-ui/navigation`: previous and next icon buttons with a "Page X of Y" status in a polite live region and an optional `summary` such as a record count. The page is controlled and 1-based, and every label can be translated.
- 7865608: Add `Popover` to `@ksojecki/purpose-ui/overlays`: a button that opens a native popover panel for help text or a short form. Unlike `Dropdown`, the trigger has no `aria-haspopup`, so screen readers announce a collapsed or expanded button instead of a menu. The panel flips when there is no room.
- 7865608: Add `SideNav`, `SideNavSection` and `SideNavLink` to `@ksojecki/purpose-ui/navigation`: sidebar navigation with titled sections and a marker on the current page. Below the `lg` breakpoint it is a button that opens the sections in a drawer. The docs sidebar now uses it: on phones a Browse docs button above the page opens it, instead of the full list after the content, and on desktop the section titles line up with the links.
- 7865608: Add `StepList` to `@ksojecki/purpose-ui/feedback`. It is an ordered list of steps, each with a `pending`, `active`, `done` or `failed` status, an icon, a status word for screen readers and optional `detail` text.
- 7865608: Add `SwatchPicker` to `@ksojecki/purpose-ui/forms`: a single choice from a set of colour swatches, built on native radio buttons, with option descriptions and marks.
- 7865608: Add `Tabs` to `@ksojecki/purpose-ui/navigation`. It switches between panels with the WAI-ARIA tabs pattern: arrow keys, Home and End select tabs, only the selected tab is in the Tab order, and hidden panels stay mounted.
- 7865608: Theme configs take an optional `harmony` (`{ base, scheme }`): monochromatic, analogous, complementary, split-complementary, triadic or tetradic. It derives every seed missing from `colors`, so a config can name one base colour; `harmonySeeds` is exported from `theme-generator`. A config with `harmony` needs 0.5.0 or later.

  New `@ksojecki/purpose-ui/theming` entry for themes users keep in the browser: `applyTheme`/`removeTheme` (one constructed stylesheet, CSP-safe), `themeStyleText`, `storeTheme`/`readStoredTheme`/`clearStoredTheme`, the `useStoredTheme` hook (system scheme, cross-tab sync) and the `ThemeSettings` form. `theme-init.js` applies a stored theme before first paint. `ColorInput` takes `pickerLabel` to name its swatch in the app's language.

  The docs get a theme generator page with a harmony picker, pinned seeds, previews, a contrast report and export, and a Custom palette in the Theme menu. `RADIUS_PRESET_VALUES` gives the rem radii of each `shape.radius` preset.

- 7865608: Add `ToastProvider` and `useToast` to `@ksojecki/purpose-ui/feedback`. The provider queues toasts in one `ToastRegion`, hides them after `duration` (5000 ms by default; `null` keeps them) and keeps the newest `max` (3). `useToast()` returns `{ show, dismiss }`; `show` returns the toast's id. Without a provider both do nothing.

### Patch Changes

- 7865608: Document the Tailwind build plugin in Get started and the README, add a Custom palette section to Theming and show the first component as a default-export `App`.
- 7865608: `Menu`, `Breadcrumbs`, `FileInput`'s file list and `ThemeSettings`' swatch list set `role="list"`, so Safari keeps announcing them as lists after Tailwind and daisyUI hide the markers.
- 7865608: `Prose` no longer adds a top margin to its first child, so a column that opens with a heading starts flush with the content above it.
- 7865608: Edit the docs pages, the README and CONTRIBUTING.md for plainer wording. No meaning or API changes.
- 7865608: Simplify internal implementations of `Combobox`, `FileInput`, `ToastProvider`, `Breadcrumbs`, `MetricGroup`, and the `purpose-ui-skills` CLI, and colocate `Combobox` and `FileInput` private modules in their component folders. No public API changes.

## 0.4.0

### Minor Changes

- c7893ef: Redesign `FileInput` as a drop zone: drag files onto it or click it to open the picker, see the selected files with their sizes, and clear them with a remove button. Dropped files are checked against `accept`. New optional props `dropText`, `browseText`, `removeLabel`, `rejectText` and `onReject`. It is still a native file input with the same props and `onChange` event; `xs` and `sm` render a compact one-row zone.
- c7893ef: Add `PublicLayout`, `Navbar` and `Footer` to `@ksojecki/purpose-ui/layout`: the public application shell (navbar, routed content and footer) that web-platform's `PublicLayout` provided, now usable without i18n setup.
- c7893ef: Add the theme generator: a JSON theme config (`purpose-ui.theme.json`, schema at `@ksojecki/purpose-ui/theme-config.schema.json`), `@ksojecki/purpose-ui/theme-generator` (`parseThemeConfig`, `generateTheme`, `themeCss`) that derives light and dark daisyUI themes with WCAG contrast checks, the `purpose-ui-theme` CLI (`init`, `build`, `check`) and a `ColorInput` form control.

### Patch Changes

- c7893ef: The contrast check fails a `var()` alias whose fallback contains square brackets or an uppercase `VAR()`, instead of measuring the token.
- c7893ef: `FileInput` with `fullWidth={false}` sizes to its content without setting a width, so a width class passed in `className` always applies.
- c7893ef: `purpose-ui-theme build` refuses an output path that resolves to the config through a symlink, and the contrast check follows `var(--token, fallback)` aliases to the token when the theme defines it.

## 0.3.2

### Patch Changes

- b935643: Document prop defaults with `@default` JSDoc tags, so editors and generated docs show them from the published type declarations.

## 0.3.1

### Patch Changes

- 4bcd116: Add `homepage`, `bugs` and `keywords` to the package metadata, so the npm page links to the documentation and issue tracker.

## 0.3.0

### Minor Changes

- 5c1ce9c: Add Avatar to @ksojecki/purpose-ui/data with image, initials, and person-icon fallbacks.

## 0.2.1

### Patch Changes

- 355ad82: Keep the package README to installation, usage and documentation links; development builds and the release process move to CONTRIBUTING.md.

## 0.2.0

### Minor Changes

- 7fc22d1: Rename the package from `@ksojecki/ui` to `@ksojecki/purpose-ui` and publish stable releases to npmjs. Update imports (`@ksojecki/ui/forms` → `@ksojecki/purpose-ui/forms`); exports, components and props are unchanged.
