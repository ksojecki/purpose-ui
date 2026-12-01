## Why

`FileInput` is daisyUI's `file-input`: the browser's own "Choose file / No file chosen" control in a bordered box. It cannot take a file dragged from the desktop, it shows only the file name the browser chooses to show, and there is no way to clear a selection. The owner wants a more modern upload control with drag and drop and a file selector. Budget's CSV import and the account avatar upload both use it.

## What Changes

- Restyle `FileInput` as a drop zone: a dashed area with an upload icon, a "Drag and drop a file here" line and a "Choose file" button. Clicking anywhere in the area or pressing Enter/Space on it opens the file picker; dropping files on it selects them.
- Show the drop target while a file is dragged over it, and show the selected files (name and size) inside the area, with a remove button that clears the selection.
- Enforce `accept` for dropped files too (the picker already filters by it). A drop with a file of another type selects nothing new and shows a message.
- New optional props for the visible text, so apps can translate it: `dropText`, `browseText`, `removeLabel`, `rejectText`. New optional `onReject(files)` callback.
- `controlSize` `xs` and `sm` render a compact one-row zone; `md` (default) and `lg` render a taller stacked zone.
- Unchanged: the component still renders a native `<input type="file">` that takes every input prop, `onChange` still receives the native change event (`event.currentTarget.files`), and `label`, `hint`, `error`, `fullWidth`, `id` and `aria-*` behave as before. Existing callers keep working without code changes.
- Semver: new optional props and a visual change, no removed or changed props. Minor bump; it rides the next minor release (`0.4.0`) with the theme generator.

## Capabilities

### New Capabilities

- `ui-forms`: form controls in `@ksojecki/purpose-ui/forms`; this change adds only the `FileInput` requirements. (`add-theme-generator` also adds this capability for `ColorInput`; whichever archives second merges into it.)

### Modified Capabilities

None.

## Impact

- `ksojecki/purpose-ui`: `src/forms/FileInput.tsx` rewritten, with the drop handling and file-size formatting split into `src/internal/` modules to stay within the lint limits; new `src/forms/FileInput.spec.tsx`; existing `FormControls.spec.tsx` file-input cases must keep passing; changeset (minor).
- `ksojecki/web-projects`: after the bump, the `apps/ui-docs/web` `file-input` page gets examples for multiple files, compact size and error, and Budget import and the profile avatar pick up the new look with no code change. Budget can later move its file field to the default `md` size; that is optional and outside this change.
- No new dependencies. The upload icon comes from the existing `react-icons/tb` set.
