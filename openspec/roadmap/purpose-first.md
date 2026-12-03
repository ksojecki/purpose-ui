# Roadmap: purpose-first Purpose UI

Goal: an app author (or an agent) names the intent, such as save, print, go back or retry, and gets the right component, icon, colour and behaviour without picking a tone.

Each phase below is one OpenSpec change in `openspec/changes/`: `align-colour-roles`, `purpose-model-v2`, `add-intent-actions`, `add-state-components`, `add-intent-inputs-and-chrome`, `intent-catalogue` and `remove-deprecated-action-props`. Phases 0 and 1 come before `add-daisyui-parity-components` is applied, because every new parity component takes a `purpose` and should use the new model.

## What the code shows today (December 2026)

Purpose UI side:

- `ActionPurpose` has seven values: save, confirm, create, edit, delete, cancel, neutral. Nothing covers back, dismiss, retry, refresh or the utility actions (print, download, share, export).
- `Button`, `IconButton`, `Link` and `ExpandToggle` expose the full `ButtonTone` (primary, secondary, accent, ghost, neutral, status colours) next to `purpose`. Apps can paint any role on any action.
- `NewButton` defaults to primary soft while `ACTION_PURPOSES.create` and the `ui-colour-roles` spec say secondary soft. The same intent gets two colours.
- The `ui-colour-roles` spec already assigns roles well (primary: main action, links, current place; secondary: create, tags, active tab; accent: checked, current step, highlight; neutral: navbar, edit, tooltips). The rules live in a spec, not in `skills/purpose-ui/SKILL.md`, so agents do not see them when choosing.

web-projects side (apps and libs, `.tsx`):

- 43 `tone=` props on actions and links (plus 15 `tone="muted"` on `Paragraph`, which is fine) against 74 `purpose=`. Common hand-picked combinations:
  - `tone="neutral" variant="soft"`: clear filters, ignore/include a transaction, expand rows. These are utility and toggle actions.
  - `tone="default"`: back, previous/next page, refresh, "show all", "change file", "import another". These are navigation and secondary actions.
  - `tone="primary"` on links: landing-page calls to action and inline "view transactions" links.
  - `tone="error"` on retry buttons, which paints a recovery action as destructive.
  - `tone="secondary"` on the recipe Edit link, which contradicts `edit` = neutral.
  - `tone="ghost"` for cancel and dismiss in account forms.
- 33 raw role classes (`text-error`, `text-success`, `bg-accent`...) mostly for signed amounts and status text in Budget.
- Hand-rolled patterns that belong in the library: `ErrorState` with retry (`libs/web-platform/src/lib/shell/ErrorState.tsx`), eye/eye-off toggles, previous/next period navigation, an unsaved-changes `beforeunload` guard in the Budget import, `navigate(-1)` back buttons, an address combobox on the allowlist.

## Colour role rules (to publish in SKILL.md and the Theming guide)

| Role                          | Means                                                  | Painted by                                                                                   |
| ----------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| primary                       | the one main step on this screen; where you are; links | `save`, `confirm`, `proceed`; `Link`; current `SideNav`/`Menu` item; focus ring; `Range`     |
| secondary                     | adding and organising                                  | `create`; tag badges; active tab; section headings when the theme asks                       |
| accent                        | selected, current, new                                 | checked controls; current step; highlight badge; selected day; text selection                |
| neutral                       | tools and chrome                                       | `edit`, `utility` (print, download, export, share, copy, refresh), toggles; navbar; tooltips |
| default / ghost               | stepping back                                          | `cancel`, `dismiss`, `back`, pagination                                                      |
| info, success, warning, error | feedback about an outcome                              | alerts, status badges, `Amount` sign; `delete` (error); never for recovery or decoration     |

Two rules on top of the table:

1. At most one solid primary action per region (a page header, a form, a dialog). Everything else steps down to soft or plain.
2. Hue comes from purpose. An app may change weight (how loud) but not hue.

## Phase 0: make the existing roles consistent

OpenSpec change `align-colour-roles` (purpose-ui, minor).

- `NewButton` takes `purpose="create"` and so becomes secondary soft, as the spec says. Same for any other icon action wrapper that hard-codes a tone.
- Add a test that renders every `ActionPurpose` through `Button`, `IconButton` and `Link asButton` and checks the class against `ACTION_PURPOSES`, so wrappers cannot drift again.
- Copy the role table above into `skills/purpose-ui/SKILL.md` ("Purpose values") and the Theming guide.
- In web-projects (separate small PR): recipe Edit link → `purpose="edit"`, retry buttons → neutral until phase 2 adds `RetryButton`.

## Phase 1: purpose model v2

OpenSpec change `purpose-model-v2` (purpose-ui, minor).

- Extend `ActionPurpose` with:
  - `proceed`: a forward step that is not a save (Next, Continue, Start). Primary solid.
  - `back`: return to the previous place. Default, with a back arrow when used on `IconButton`.
  - `dismiss`: close a panel, alert or dialog. Ghost, close icon.
  - `retry`: recover from a failure. Neutral soft, refresh icon. Not error.
  - `utility`: tools that do not change data (print, export, copy, share, refresh). Neutral soft.
  - `toggle`: a two-state control. Neutral soft, with `aria-pressed`.
- Add `emphasis?: 'high' | 'normal' | 'low'` to `Button`, `IconButton` and `Link asButton`. It maps to solid / soft / plain within the purpose's hue. `high` on a non-primary purpose keeps its hue (a solid error delete in a confirmation dialog stays legitimate).
- Give each action purpose a default icon (`purpose` on `IconButton` no longer needs an `icon` for the common cases).
- Mark `tone` and `variant` `@deprecated` in JSDoc on these four components, with the replacement named. Keep them working; a later minor release removes them.
- `Link` text links: drop `tone` for inline links (they are always primary ink); keep `purpose` only for `asButton`.
- Spec: modify `ui-actions` and `ui-colour-roles`.

## Phase 2: actions that carry behaviour

OpenSpec change `add-intent-actions` (purpose-ui, minor). Rule of thumb: an intent that only changes meaning is a `purpose` value; an intent that brings behaviour is a component.

- `PrintButton`: calls `window.print()`; pairs with phase 4 print styles. Optional `target` ref to print one region.
- `DownloadButton`: takes `href` or a `getFile(): Promise<Blob>` plus `filename`; shows loading while the blob is built; announces completion.
- `ExportMenu`: a `Dropdown` of formats (`csv`, `json`, `pdf`...) each with its own handler; utility purpose.
- `ShareButton`: `navigator.share` where available, otherwise copies the URL through `CopyButton` and shows a toast.
- `RefreshButton` and `RetryButton`: spin while `isLoading`; `RetryButton` is what `ErrorState` uses.
- `BackButton` / `BackLink`: `to` when known, history back otherwise; always labelled.
- `CloseButton`: the dismiss X used by `ModalWindow`, `Drawer`, `Alert`, `BottomSheet`, so every close looks the same.
- `ToggleButton`: `pressed` and `onPressedChange`, two icons or labels (covers Budget's ignore/include and show/hide).
- Retire `EditButton`, `DeleteButton`, `NewButton` in favour of `IconButton purpose=...` once phase 1 gives default icons; keep them as thin deprecated aliases until the removal release.

## Phase 3: states and guards

OpenSpec change `add-state-components` (purpose-ui, minor).

- `ErrorState`: message plus optional `RetryButton`; moves from web-platform into `feedback`.
- `LoadingState`: spinner or skeleton with a polite live-region label, for whole regions.
- `ConfirmDialog`: generic confirmation with `purpose` (confirm, delete, proceed) choosing the confirm button; `ConfirmDeletePanel` becomes one use of it.
- `UnsavedChangesGuard`: `when` flag; registers `beforeunload` and an optional router blocker callback, and renders a `ConfirmDialog`. No router dependency in the library; the app passes the blocker.
- `Amount`: formats money with `Intl.NumberFormat`, colours by sign (`success` ink for income, `error` ink for expense, neutral for zero) with a `signed` option and a text sign for colour-blind readers. Replaces most raw `text-success` / `text-error` in Budget.
- `Delta`: change against a previous value with arrow icon and purpose by direction, with `higherIsBetter`. Feeds `Metric`.

## Phase 4: inputs and page chrome

OpenSpec change `add-intent-inputs-and-chrome` (purpose-ui, minor).

- `SearchInput`: search icon, clear button, optional debounce, `type="search"` and `role="search"` wrapper.
- `PasswordInput`: show/hide with `ToggleButton`; used by the web-platform auth pages.
- `PeriodNavigator`: previous / label / next for months and years (Budget home and report pages); compact mode of `Pagination` covers numbered pages.
- `Combobox` already handles async options; the `AddressCombobox` allowlist entry goes away in the web-projects migration.
- `PageActions` (or `Toolbar`): lays out the actions in a `PageHeader`, enforces one primary, and moves the overflow into a "More" menu on narrow screens.
- Print support: `PrintOnly` and `ScreenOnly` wrappers plus print rules in `theme.css` that hide `Navbar`, `SideNav`, `Footer`, `PageActions` and toasts and drop backgrounds. Recepturomat's recipe page is the first consumer.
- `SkipLink` and `ExternalLink` (new-tab icon, `rel="noreferrer"`, "opens in a new tab" for screen readers).

## Phase 5: make intent discoverable for agents

OpenSpec change `intent-catalogue` (purpose-ui, minor) and a `ksojecki` store change for the web-projects side.

- Add an "I want to..." table at the top of `skills/purpose-ui/SKILL.md`: save → `Button purpose="save"`, print → `PrintButton`, go back → `BackLink`, show a failed load → `ErrorState`, and so on. Keep it generated or checked by `docs/src/app/skills.spec.ts` so it cannot list a missing export.
- Ship `catalog.json` in the package: component, group, intents, purposes, required props. The agent-skills CLI already in `src/agent-skills` can print it.
- web-projects `pnpm run check:ui`: flag `tone=` and `variant=` on `Button`, `IconButton` and `Link`, and raw role classes (`text-error`...), with the purpose to use instead. Allowlist entries need a reason, as today.
- Migrate web-projects: `pnpm ui:use` the new version, replace the 43 action `tone=` uses and the role classes, delete the local `ErrorState`, run Budget E2E.

## Order and sizing

| Phase | Change                                              | Repo                                 | Bump  | Rough size |
| ----- | --------------------------------------------------- | ------------------------------------ | ----- | ---------- |
| 0     | align-colour-roles                                  | purpose-ui (+ small web-projects PR) | minor | small      |
| 1     | purpose-model-v2                                    | purpose-ui                           | minor | medium     |
| then  | add-daisyui-parity-components (already proposed)    | purpose-ui                           | minor | large      |
| 2     | add-intent-actions                                  | purpose-ui                           | minor | medium     |
| 3     | add-state-components                                | purpose-ui                           | minor | medium     |
| 4     | add-intent-inputs-and-chrome                        | purpose-ui                           | minor | medium     |
| 5     | intent-catalogue + migration                        | both (`ksojecki` store)              | minor | medium     |
| later | remove deprecated `tone`/`variant` and icon aliases | purpose-ui                           | minor | small      |

## Open questions

The package is pre-1.0: every phase, including the breaking removal, ships as a minor release.

1. Should `tone` go entirely? The plan assumes it leaves the action components and stays on nothing app-facing.
2. `Amount` takes `currency` and an optional `locale` (falling back to the nearest `lang`), with no provider. Revisit if apps repeat the wrapper.
3. Print: the changes plan whole-page print with print styles; a region print can follow if a page needs it.
