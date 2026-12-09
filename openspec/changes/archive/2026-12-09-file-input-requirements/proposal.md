## Why

Apps using `FileInput` currently place file format and size limits in `hint` below the drop zone, separating the constraints from the upload prompt. The zone also draws a thick 2px dashed border that clashes with Purpose UI's 1px solid form controls and lacks Tactile recessed depth.

## What Changes

- Add an optional `requirements` prop to `FileInput` that renders accepted format and size constraints inside the drop zone beneath `dropText`, wired into `aria-describedby` while no file is selected.
- Replace the 2px dashed border on `FileInput` with a 1px solid `var(--control-border)` well (`bg-base-200/45`), matching `.input` depth (`--recessed-shadow` in Tactile, `--shadow-xs` in Default) and adding a subtle icon tile in stacked sizes (`md`, `lg`).
- Update `FileInput` tests, docs examples and screenshots.

## Capabilities

### Modified Capabilities

- `ui-forms`: `FileInput` accepts `requirements` rendered inside the drop zone and referenced by `aria-describedby`, and draws a solid bordered well instead of a dashed border.

## Impact

- `src/forms/FileInput/FileInput.tsx`, `src/forms/FileInput/FileDropContent.tsx`, `theme.css`
- `src/forms/FileInput/FileInput.spec.tsx`, `src/surfaces.spec.tsx`
- `docs/src/content/components/file-input.mdx`, `docs/src/examples/file-input/`
