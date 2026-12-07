## Context

`manifest.ts` reads page frontmatter and already supports an optional `subgroup`, used only by Forms (`Text entry`, `Choice`, `Pickers`, `Structure`). `DocsNav` renders ungrouped pages first, then one `SideNavGroup` per subgroup. Source groups cross-import: `Navbar` uses five modules, `ConsentSettings` six, and `ExportMenu`, `DatePicker` and `TimePicker` import `navigation/Dropdown`. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**

- Make the primitive/composite/pattern split visible in navigation and on each page.
- Keep the split checked so it cannot drift from the code.

**Non-Goals:**

- Moving files, changing exports or adding a `patterns` subpath.
- Resolving the `actions → navigation` and `forms → navigation` imports.
- Reworking the Forms subgroups.

## Decisions

**Tier is a frontmatter field, separate from `subgroup`.** `subgroup` is a free label by topic and only Forms has it. Tier is a fixed enum on every page. Alternative: reuse `subgroup` with tier names. Rejected because Forms would lose its topic grouping and the enum would not be validated.

**Forms keeps subgroups in the sidebar.** Three levels (group, subgroup, tier) is too deep for a 30-item list. Forms pages still carry a tier, shown on the page and in the index. Alternative: tier headings in Forms and subgroups dropped. Open to revision; it is a change in `DocsNav` only.

**Definitions** (written in `docs/AGENTS.md` and the Components guide):

- `primitive`: one element or one small group of native elements; imports no other library component.
- `composite`: assembles primitives from one domain and owns behaviour (state, async, focus, announcements).
- `pattern`: a ready-made fragment of a page or flow, joining components from more than one group.

**Initial assignment**, from the current imports:

- actions: primitive: Button, ButtonGroup, IconButton, FloatingActionButton, ToggleButton, ExpandToggle; composite: BackButton, CloseButton, CopyButton, DownloadButton, ExportMenu, PrintButton, RefreshButton, RetryButton, ShareButton.
- data: primitive: Amount, Avatar, Delta, DescriptionList, Legend, Metric, Table, Timeline; composite: DataTable.
- feedback: primitive: Alert, Badge, Progress, Skeleton, Spinner, Status, StepList, Tooltip; composite: Toast, ToastProvider; pattern: ConfirmDeletePanel, EmptyState, ErrorState, LoadingState.
- forms: primitive: Checkbox, Field, Input, Radio, Range, Rating, Select, Switch, Textarea, SegmentedControl, Calendar, ColorWheel, SwatchPicker; composite: ColorInput, Combobox, DatePicker, FileInput, FormField, NumberInput, PasswordInput, SearchInput, TimePicker, FilterGroup; pattern: FilterBar, FilterRow, FormActions.
- layout: primitive: BottomSheet, Card, Carousel, Disclosure, Divider, Indicator, PageContainer, PrintOnly, ScreenOnly, Section; composite: Hero, PageHeader, Page; pattern: PageActions, PublicLayout.
- navigation: primitive: BackLink, Breadcrumbs, Dock, Dropdown, ExternalLink, Link, Menu, SkipLink, Tabs, SideNav; composite: LanguageSwitcher, NavMenu, Pagination, PeriodNavigator.
- overlays: primitive: Drawer, ModalWindow, Popover; composite: ConfirmDialog, UnsavedChangesGuard; pattern: ConsentBanner, ConsentSettings.
- theming: composite: ColorSchemeOptions, ThemeSettings.
- typography: primitive: Heading, Kbd, Paragraph, Prose.

The consistency test is the final authority; the apply step corrects any page the test contradicts and records the change here.

**Consistency test** reads each page's main component source from `src/` and checks its relative imports against the library's component folders, ignoring `internal/` and `icons`. It sits next to `coverage.spec.ts` and uses the same page list.

## Risks / Trade-offs

- The import rule is a heuristic: a primitive that renders `Icon` or `Spinner` internally would fail. Mitigation: the rule applies to library components, and `Spinner` inside `Button` is reviewed case by case; the page's tier is set by judgement and the test reports the conflict.
- About 100 one-line page edits create a large diff. They are mechanical and reviewed through the test.
- Three tiers can be argued at the edges (`Page`, `PageHeader`). The definitions and the test settle each case.
