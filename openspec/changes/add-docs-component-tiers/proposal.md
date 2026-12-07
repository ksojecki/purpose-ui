## Why

The docs list every component of a group in one alphabetical run. `Button` sits beside `ExportMenu`, and `Divider` beside `PublicLayout`, so a reader cannot tell a single element from a ready-made assembly. The library already has this split in code: single-file components, multi-file folders, and the intent actions built on one shared `IntentButton`.

## What Changes

- Every component page declares a `tier` in its frontmatter: `primitive`, `composite` or `pattern`.
- The sidebar groups pages by tier inside each group that has no subgroups. A group whose pages all share one tier shows no tier headings.
- The component page shows its tier as a label under the title, with a one-line definition.
- The All components page groups each import subpath by tier.
- The docs build rejects a page without a valid `tier`.
- A test checks each page's tier against the source: a `primitive` imports no other component from the library, and a `pattern` or `composite` imports at least one.
- The three definitions are written once in the contributing guide for docs (`docs/AGENTS.md`) and in the docs Components guide.
- No component, export, subpath or prop changes.

Public API: unchanged. The published package gets no code change, so no changeset and no version bump. The docs package is not published as a library.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-docs`: component pages carry a tier, and the sidebar, the page and the component index show it.

## Impact

- `docs/src/content/components/*.mdx`: one `tier` line per page (about 100 pages).
- `docs/src/app/content/` (manifest, groups), `docs/src/app/layout/DocsNav.tsx`, `docs/src/app/pages/ComponentView.tsx`, `docs/src/app/pages/ComponentsIndexView.tsx`.
- New spec test next to `coverage.spec.ts`.
- `docs/AGENTS.md`, `openspec/specs/ui-docs/spec.md` on archive.
- Follow-up, not in this change: a `patterns` entry point and moving pattern components out of the domain groups.
