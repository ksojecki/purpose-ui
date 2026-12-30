## 1. Icons and Markdown Renderer

- [x] 1.1 Add formatting icon names (`heading`, `bold`, `italic`, `link`, `code`, `codeBlock`, `list`, `listNumbers`, `quote`) to `src/internal/Icon.tsx` and `src/tabler-icons/index.ts`.
- [x] 1.2 Implement zero-dependency, SSR-safe, XSS-safe Markdown parser and React renderer in `src/internal/markdown/parseMarkdown.ts` and `src/internal/markdown/renderMarkdown.tsx`.
- [x] 1.3 Extend `src/typography/Prose.tsx` with semantic token styles for blockquotes, fenced code blocks, horizontal rules, links, and tables.
- [x] 1.4 Export `Markdown` from `src/typography/Markdown.tsx` and `src/typography/index.ts`.

## 2. MarkdownEditor Component and Styling

- [x] 2.1 Implement selection and formatting transforms (`src/forms/MarkdownEditor/formatting.ts`) and translatable label defaults (`src/forms/MarkdownEditor/labels.ts`).
- [x] 2.2 Implement `MarkdownEditor` (`src/forms/MarkdownEditor/MarkdownEditor.tsx`) with controlled/uncontrolled value, `Field` integration, Write/Preview/Split switcher, roving-tabindex toolbar, `Ctrl`/`Cmd` + `B`/`I`/`K` shortcuts (IME-safe), undo preservation, 44px mobile touch targets, and SSR safety.
- [x] 2.3 Add `.purpose-markdown-editor` surface and focus-within rules to `theme.css` using `--control-border`, `--hairline`, `--recessed-shadow` with `--shadow-xs` fallback, and `--focus-ring-color`.
- [x] 2.4 Export `MarkdownEditor` and its types from `src/forms/index.ts`.

## 3. Tests

- [x] 3.1 Add `src/typography/Markdown.spec.tsx` covering CommonMark + GFM syntax, `role="list"`, raw HTML escaping, unsafe URL stripping, and `react-dom/server` SSR.
- [x] 3.2 Add `src/forms/MarkdownEditor/MarkdownEditor.spec.tsx` covering controlled/uncontrolled editing, `Field` ARIA wiring, every toolbar action, keyboard shortcuts and IME composition, undo preservation, roving-tabindex keyboard navigation, Write/Preview/Split modes, custom `renderPreview`, custom `labels`, `disabled`/`readOnly`, and SSR.
- [x] 3.3 Add a CSS fallback check in `src/surfaces.spec.tsx` pinning `.purpose-markdown-editor`'s `--recessed-shadow` fallback.

## 4. Docs, Skill, Changeset, and Screenshots

- [x] 4.1 Add `docs/src/content/components/markdown-editor.mdx` and examples in `docs/src/examples/markdown-editor/`.
- [x] 4.2 Add `docs/src/content/components/markdown.mdx` and examples in `docs/src/examples/markdown/`.
- [x] 4.3 Add `MarkdownEditor` and `Markdown` entries to `skills/purpose-ui/SKILL.md`.
- [x] 4.4 Add a minor changeset under `.changeset/`.
- [x] 4.5 Build docs and capture inspected screenshots in Default and Tactile, light and dark, and 375px under `docs/screenshots/markdown-editor/`.

## 5. Verification

- [x] 5.1 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm docs:build`, `pnpm docs:test`, `pnpm pack`, `pnpm test:bins`, `pnpm test:tree-shaking`, and `pnpm test:geometry`.
- [x] 5.2 Install the packed tarball in a clean consumer and verify imports, types, and CSS.
