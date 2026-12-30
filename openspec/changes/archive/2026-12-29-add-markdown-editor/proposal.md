# Proposal: Add MarkdownEditor and Markdown

## Why

Apps built on `@ksojecki/purpose-ui` need to edit and preview plain Markdown strings inside standard forms without pulling in a heavy third-party editor or overriding foreign stylesheets. Consumers also duplicate small Markdown parsers (such as `libs/pages/src/ui/Markdown.tsx` in `web-projects`) because the library has `Prose` for reading typography but no Markdown renderer or editor.

## What Changes

- Add `MarkdownEditor` to `@ksojecki/purpose-ui/forms`:
  - Supports controlled (`value` / `onChange`) and uncontrolled (`defaultValue`) plain Markdown strings.
  - Integrates with `Field` (`label`, `hint`, `error`, `disabled`, `readOnly`, `placeholder`, `id`, `name`, `rows`, `controlSize`, `fullWidth`, `aria-invalid`, `aria-describedby`).
  - Provides a compact `role="toolbar"` with roving `tabIndex` and arrow-key navigation for heading, bold, italic, link, inline code, code block, bullet list, numbered list, and blockquote actions, plus `Ctrl`/`Cmd` + `B`, `I`, `K` shortcuts that preserve browser undo/redo and ignore IME composition.
  - Switches between Write and Preview modes, with an optional Split mode on wide screens (`allowSplit`), rendering preview content inside `Prose` via the built-in renderer or an optional `renderPreview` callback.
  - Exposes all visible and accessible strings through `labels?: Partial<MarkdownEditorLabels>` with English defaults and no i18n dependency.
- Add `Markdown` to `@ksojecki/purpose-ui/typography`:
  - Parses CommonMark core plus GFM strikethrough, task lists, and tables directly into React elements inside `Prose`.
  - Strips raw HTML by rendering it as plain text and allowlists link protocols (`http:`, `https:`, `mailto:`, relative paths and anchors) so unsafe HTML and `javascript:` URLs cannot run.
  - Runs without `window` or `document`, safe under `react-dom/server` SSR.
- Extend `Prose` in `@ksojecki/purpose-ui/typography` with semantic styles for blockquotes, fenced code blocks, horizontal rules, links, and tables using theme tokens.
- Add nine formatting icon names (`heading`, `bold`, `italic`, `link`, `code`, `codeBlock`, `list`, `listNumbers`, `quote`) to `IconName` and `tablerIcons`.

## Capabilities

### Modified Capabilities

- `ui-forms`: Add `MarkdownEditor` requirements for editing, toolbar, shortcuts, Write/Preview/Split modes, labels, accessibility, mobile targets, and SSR.
- `ui-typography`: Add `Markdown` rendering and sanitisation requirements and `Prose` support for rendered Markdown elements.
- `ui-icons`: Add formatting icon names to `IconName` and `tablerIcons`.

## Impact

- Public API change: yes (adds `MarkdownEditor`, `MarkdownEditorProps`, `MarkdownEditorLabels`, `MarkdownEditorMode` to `@ksojecki/purpose-ui/forms`; adds `Markdown`, `MarkdownProps` to `@ksojecki/purpose-ui/typography`; adds nine names to `IconName` and `tablerIcons`).
- Semver bump: `minor` (`0.x` package; apps spreading `tablerIcons` receive the new icons automatically).
- Runtime dependencies: none added (`culori` remains the only runtime dependency).
- Docs & skills: add docs pages for `MarkdownEditor` and `Markdown`, update `skills/purpose-ui/SKILL.md`, and add a changeset.
