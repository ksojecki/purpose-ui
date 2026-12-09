# Proposal

## Why

The docs header search matches page titles and group labels only. Typing a prop name, a hook such as `useShare` or a phrase from a guide finds nothing.

## What Changes

- A Vite plugin serves `virtual:search-index`: the path and plain text of every guide and component page, with frontmatter, code fences, JSX tags and Markdown syntax removed. The frontmatter description stays in the text.
- `DocsSearch` imports the index on first focus, so it ships as one chunk outside the main bundle. Title search works while it loads.
- A text-only match ranks after title and group matches and is listed under a `Page text` group heading.
- Search stays in the browser. No service or new dependency.

The published package does not change, so there is no changeset.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-docs`: adds a requirement for full-text header search.

## Impact

- `docs/vite/searchIndex.ts`, `docs/vite.config.mts`, `docs/src/virtual-search-index.d.ts`
- `docs/src/app/layout/searchPages.ts`, `docs/src/app/layout/DocsSearch.tsx` and their specs
