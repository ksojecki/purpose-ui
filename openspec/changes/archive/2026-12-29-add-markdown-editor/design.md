# Design: MarkdownEditor and Markdown

## Context

`@ksojecki/purpose-ui` keeps runtime dependencies minimal (only `culori`), supports Default and Tactile styles in light and dark schemes across every palette, and requires SSR safety (`react-dom/server`), keyboard/screen-reader parity, and 44px touch targets at 375px. Existing building blocks—`Field`, `FieldMessages`, `SegmentedControl`, `Prose`, `Icon`, and the `.textarea` / `--control-border` / `--recessed-shadow` tokens in `theme.css`—already cover form labelling, mode switching, reading typography, and recessed field surfaces.

## Options Compared

| Criterion                              | Option A: Build on native `<textarea>` + own toolbar + built-in Markdown-to-React renderer         | Option B: Wrap `@uiw/react-md-editor` or `EasyMDE`                                                  | Option C: Wrap ProseMirror/Lexical (`Milkdown`, `MDXEditor`, `Tiptap`)                      |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Runtime dependencies & bundle          | Zero new dependencies; tree-shakes cleanly out of apps that only import `Input`/`Button`           | Adds third-party editor + parser/CodeMirror (~100–250 KB)                                           | Heavy dependency graph (200–600 KB+ gzipped)                                                |
| Default & Tactile styling (light/dark) | Native fit with `--control-border`, `--hairline`, `--recessed-shadow`, and `Prose`; no foreign CSS | Ships opinionated CSS that conflicts with daisyUI v5 and requires fragile overrides across palettes | Requires full custom theme layers for toolbar, menus, and document nodes                    |
| SSR safety                             | Pure React render; no `window` or `document` on import or initial render                           | `EasyMDE` / CodeMirror touch DOM on mount/import; hydration mismatches common                       | Complex editor state hydration and SSR guards                                               |
| Keyboard, IME, undo & screen readers   | Native `<textarea>` undo/redo, IME composition, selection, and screen-reader behaviour             | Custom keymaps often fight browser undo or expose unlabelled toolbar buttons                        | ContentEditable quirks on mobile and screen readers; Markdown round-trip rewrites user text |
| Mobile at 375px                        | Full control over wrapping toolbar and 44px touch targets                                          | Fixed-width toolbars overflow or shrink below 44px                                                  | Dense floating toolbars and mobile selection glitches                                       |
| Maintenance                            | Self-contained in `src/forms/MarkdownEditor/` and `src/internal/markdown/`                         | Coupled to upstream CSS/DOM changes                                                                 | High upgrade churn across plugin ecosystems                                                 |

### Decision

Choose **Option A**: build `MarkdownEditor` on a native `<textarea>` inside one bordered editor surface, paired with purpose-ui's own roving-tabindex toolbar, `SegmentedControl` mode switcher, and a zero-dependency Markdown-to-React renderer shared with a new `Markdown` component in `@ksojecki/purpose-ui/typography`.

### Decisions on Open Questions

1. **Raw Markdown vs WYSIWYG**: Raw Markdown with Write/Preview modes and optional side-by-side Split mode on wide screens (`allowSplit`, default `true` so Split appears at `md:` and up when enabled, or hidden when `allowSplit={false}`).
2. **Markdown syntax for v1**: CommonMark core (headings `#`–`######`, paragraphs, soft/hard line breaks, bold, italic, inline code, fenced code blocks, links, unordered and ordered lists, blockquotes, horizontal rules) plus practical GFM extensions (strikethrough `~~`, task lists `- [ ]`/`- [x]`, and tables).
3. **Image uploads/paste and slash commands**: Out of scope for v1.
4. **Separate `Markdown` export**: Export `Markdown` from `@ksojecki/purpose-ui/typography` so apps such as `web-projects` can replace custom parsers (`libs/pages/src/ui/Markdown.tsx`) and `MarkdownEditor` can reuse it directly for Preview.
5. **Built-in renderer vs required `renderPreview`**: Ship the built-in zero-dependency renderer so `MarkdownEditor` works out of the box with SSR and XSS safety, while keeping an optional `renderPreview?: (markdown: string) => ReactNode` prop for custom pipelines.

## Architecture

### Module Layout

- `src/internal/markdown/parseMarkdown.ts`: Pure TypeScript block and inline parser returning typed AST nodes (no DOM, no `dangerouslySetInnerHTML`).
- `src/internal/markdown/renderMarkdown.tsx`: Converts AST nodes to React elements (`h1`–`h6`, `p`, `ul role="list"`, `ol role="list"`, `li`, `blockquote`, `pre`, `code`, `a`, `strong`, `em`, `del`, `hr`, `br`, `table`/`thead`/`tbody`/`tr`/`th`/`td`, task checkboxes). Allowlists URL protocols (`http:`, `https:`, `mailto:`, relative `/`, `./`, `../`, `#`); unsafe URLs render their link text as plain text instead of an anchor. Raw HTML tokens are rendered as plain text.
- `src/typography/Markdown.tsx`: Public component wrapping `renderMarkdown` in `Prose` (with optional `className` and `emptyText` if needed).
- `src/forms/MarkdownEditor/`:
  - `formatting.ts`: Pure selection-transform functions for each action (heading, bold, italic, link, inline code, code block, bullet list, numbered list, blockquote) returning `{ nextValue, selectionStart, selectionEnd }`, plus an insertion routine that applies edits via `document.execCommand('insertText', ...)` when supported so browser undo/redo stays intact, falling back to updating the controlled/uncontrolled value and restoring selection range.
  - `labels.ts`: `MarkdownEditorLabels` interface and `DEFAULT_MARKDOWN_EDITOR_LABELS` English defaults.
  - `MarkdownEditor.tsx`: Component wiring `Field` / `FieldMessages`, controlled/uncontrolled state, Write/Preview/Split `SegmentedControl`, roving-tabindex `role="toolbar"`, keyboard shortcuts (`Ctrl`/`Cmd` + `B`, `I`, `K`, ignoring `isComposing`), and preview pane.
  - `index.ts`: Barrel exporting `MarkdownEditor` and its public types.

### Visual Layout & Theming

- **Quiet framing**: One bordered editor surface (`.purpose-markdown-editor`) matching `.textarea` tokens: `background-color: var(--color-base-100)`, `border: 1px solid var(--control-border)`, `border-radius: var(--radius-field)`, and `box-shadow: var(--recessed-shadow, var(--shadow-xs))` when enabled (recessed in Tactile, `--shadow-xs` in Default). Error state switches border to `var(--color-error)`. Focus-within shows the standard `3px solid var(--focus-ring-color)` ring with `2px` offset and primary border cue, suppressing the inner `<textarea>` outline so only one ring draws.
- **Header bar**: Top strip inside the editor frame with a `1px solid var(--hairline)` bottom divider. Holds the formatting toolbar on the left and the `SegmentedControl` (Write / Preview / optional Split on `md:`) on the right, wrapping cleanly at 375px.
- **Toolbar buttons**: Compact ghost icon buttons with concentric radius (`max(0px, calc(var(--radius-field) - 4px))`), `min-h-11 min-w-11` (44×44px) on small viewports (`< 640px`) and compact `sm:min-h-8 sm:min-w-8` on desktop. Disabled in Preview mode or when `disabled` / `readOnly` is set.
- **Default vs Tactile**: Existing Default visuals do not change. The new `.purpose-markdown-editor` rule reads `--recessed-shadow` with `--shadow-xs` fallback (matching `.textarea` and `.purpose-file-zone`), so Default gets the flat `--shadow-xs` border and Tactile gets the recessed surface shadow.

### Accessibility

- `Field` wraps the editor when `label` is provided; `<label htmlFor={controlId}>` points directly at the `<textarea>`.
- `aria-describedby` links `hint`, `error`, and caller `aria-describedby`; `aria-invalid` is set when `error` is present.
- Toolbar uses `role="toolbar"` with `aria-label={mergedLabels.toolbar}` and roving `tabIndex`: only one button has `tabIndex={0}` (the rest `-1`), `ArrowLeft` / `ArrowRight` / `Home` / `End` move focus across enabled buttons, so Tab moves straight from the toolbar into the `<textarea>`.
- Preview region has `aria-label={mergedLabels.previewRegion}` and renders `mergedLabels.emptyPreview` in muted text when the value is blank.
- Lists rendered by `Markdown` include `role="list"` so Safari preserves list semantics despite Tailwind preflight.
