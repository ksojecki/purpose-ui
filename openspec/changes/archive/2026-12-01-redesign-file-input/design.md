# Design

## Context

- `src/forms/FileInput.tsx` renders `<input type="file" class="file-input …">` inside `Field` (with `label`) or with `FieldMessages` (bare). It forwards every input prop, so callers read `event.currentTarget.files` in `onChange` and keep the input uncontrolled.
- Callers today: Budget import (`controlSize="sm"`, `aria-label`, inside its own `Field` next to a submit button) and the account avatar (`controlSize="sm"`, `label`, `hint`, `error`). Both read `files[0]` in `onChange`.
- `.oxlintrc.json` caps functions at 12 statements, complexity 10 and 80 lines, so the component needs small parts.

## Goals / Non-Goals

**Goals:**

- Keep the public contract: a native file input, the same props, the same `onChange` event. Callers change nothing.
- One drop path that works in every supported browser and in jsdom tests.

**Non-Goals:**

- Upload progress, upload requests or image previews. The component selects files; the app uploads them.
- A controlled `files` prop. File inputs can't be controlled by value; callers that need to reset use `key` or the remove button.
- Limits on file count or size. Apps already validate size (Budget, avatar) and show it through `error`.

## Decisions

### Native input stretched over the zone

The `<input type="file">` is positioned over the whole zone (`absolute inset-0 h-full w-full`, `opacity-0`, `cursor-pointer`; a file input has an intrinsic width, so `inset-0` alone does not stretch it). Clicks anywhere open the picker natively and Tab, Enter and Space work as on any file input. The zone cancels every `dragover` and handles every `drop` itself, on the input or on a child, so Chrome cannot select a file that fails `accept`; matching files are copied into the input, which fires the native `change`. Drops without files are ignored. The zone draws the focus ring with `has-[input:focus-visible]`.

Alternatives: a `<label>` wrapping a visually hidden input would give the input a second label and change its accessible name; a `div` with `onClick` calling `input.click()` needs its own keyboard handling and role. Both lose native behaviour for no gain.

### Drop handling on the zone

The zone handles `dragenter`/`dragleave`/`dragover`/`drop` with a depth counter so child elements don't flicker the highlight (`data-dragging`). On `drop` it checks the files against `accept` (extensions case-insensitively, `type/*` and exact MIME types):

- all match and the drop landed on the input → let the browser select them (no `preventDefault`);
- all match but the drop landed on a child above the input (the selected-file row, the remove button) → `preventDefault`, set `input.files` from a `DataTransfer` and dispatch a bubbling `change` so React's `onChange` fires;
- any file does not match → `preventDefault`, call `onReject`, show `rejectText`.

Without `multiple`, a drop of several files is rejected the same way the browser rejects it. The matching lives in `src/internal/fileAccept.ts` with its own spec.

### Clearing

Remove sets `input.value = ''` and dispatches `change`, so callers get an empty `files` list through the same `onChange` they already handle.

### Selection display

The component keeps the current `File[]` in state, read from the input on every `change`. On the parent form's `reset` it reads `files` again in a `setTimeout(0)`, because `reset` fires before the browser empties the input and a handler may cancel it; reading after the event shows whatever the input really holds. Each file shows its name (truncated with `title` for the full name) and a size from `Intl.NumberFormat` with the `byte`/`kilobyte`/`megabyte` units in the user's locale (`src/internal/fileSize.ts`). The list is an `aria-live="polite"` region placed above the input (`relative z-10`) together with the remove `IconButton`.

### Look

Unboxed page flow still applies, but a drop zone needs a visible target, so the frame carries meaning: `rounded-box border-2 border-dashed border-(--control-border) bg-base-100`. Drag-over and hover: `border-primary bg-primary/5`. Error: `border-error`. Disabled: `opacity-60 cursor-not-allowed`, no highlight. The upload icon is `TbUpload` in `text-(--ink-muted)`; the "Choose file" action is drawn with the `Button` classes (`buttonClassName`, outline, size by `controlSize`) on a `span`, because the input underneath is the real control. Only theme tokens are used, so all palettes work in light and dark.

```
md / lg                                   xs / sm
┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐            ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐
           ⤒                              ⤒ Drag and drop a file here [Choose file]
   Drag and drop a file here              └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘
        [ Choose file ]
└ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘           selected:  📄 statement.csv · 12 KB      ✕
```

## Risks / Trade-offs

- [A drop the browser would apply natively skips the `accept` check] → the zone's `drop` handler copies the files into the input for every target; covered by a spec.
- [`DataTransfer` constructor missing (old Safari, jsdom)] → when it is missing, a drop is ignored after `preventDefault`, so the browser never navigates to the file; the picker still works.
- [Visual change for existing callers at `sm`] → the compact row keeps roughly the old height; checked in Budget import and the profile page after the bump.
