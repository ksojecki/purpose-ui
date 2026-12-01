## Context

`Input` and `Select` share `Field`, `FieldMessages` and `fieldDescribedBy` for labels and messages. `Dropdown` uses the native popover API, which moves focus handling to the platform; a combobox must keep focus in the input, so it cannot reuse that panel. The reference implementation is transport-heat-map's `AddressCombobox` (saved and suggested groups, Enter submits free text).

## Goals / Non-Goals

**Goals:**

- One accessible autocomplete that covers async suggestions (addresses) and a filtered static list (recipe references).

**Non-Goals:**

- Filtering, debouncing or fetching inside the component; the caller owns the option list.
- Multi-select, chips, or free-text "create" options.

## Decisions

- **Controlled text:** `inputValue` + `onInputChange` are required. The address picker rewrites the text after a pick, so an uncontrolled input would drift. Alternative considered: `defaultValue`. Rejected because both consumers already hold the text in state.
- **Option shape:** `{ value: string; label: string; description?: ReactNode; group?: string }`. `description` renders after the label (the "Saved" badge). `onSelect` receives the whole option, so the caller keeps any extra data by `value`.
- **ARIA:** WAI-ARIA 1.2 combobox with `aria-activedescendant`; options have stable ids derived from `useId` and their index. Option rows call `preventDefault` on `mousedown` so a click never blurs the input.
- **Popup:** an absolutely positioned panel under the input, inside a `relative` wrapper, with the same surface classes as `Dropdown` (`rounded-box border border-base-300 bg-base-100 shadow-(--elevation-3)`), `max-h-72` and scrolling. The highlighted row uses `bg-base-200`; the highlight scrolls into view.
- **Highlight reset:** the highlight index resets on every typed change and is ignored when it is past the end of a new option list.
- **Split:** state and key handling live in `src/internal/useComboboxState.ts`, the list in `src/internal/ComboboxList.tsx`, to stay inside the lint function and file limits.
- **Colours:** theme tokens only (`base-*`, `error` through `input-error`), so every palette works in light and dark.

## Risks / Trade-offs

- [The popup can be clipped by an `overflow: hidden` ancestor] → Document it; anchor positioning in a popover can follow if a consumer hits it.
