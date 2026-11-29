# Platform UI agent guide

- Keep `src/` free of app-specific behavior. Export components through their group’s `index.ts` and keep implementation details in `src/internal/`.
- Keep component names free of the `Ui` prefix. Keep props simple, prefer composition, and reuse existing patterns.
- Use semantic `purpose` props and theme tokens instead of fixed colors. Check palette changes in both light and dark modes.
- Do not add lint suppression comments or directories or files named `utils`, `common`, `helpers`, or `misc`.
- Add tests alongside changed components and check keyboard and screen reader behavior.
- Before handoff run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm pack`. For export or CSS changes, install the archive in a clean consumer rather than relying on source imports.
- Branch from `next` and open PRs against it; only hotfixes and Version packages PRs target `main`. Add a changeset (`pnpm changeset`) to any PR that changes the published `@ksojecki/purpose-ui` package. Promote `next` to `main` with a merge commit, never squash. See the README Releases section.
- When you add or change a component, update its page in `docs/` (see `docs/AGENTS.md`). `tests/docs-coverage.spec.ts` fails when an exported component has no page.
- Plan behaviour changes with `openspec-flow` and the OpenSpec skills in the `ksojecki-workflow` Devin org plugin. Local specs live in `openspec/`; use the [ksojecki/openspec store](https://github.com/ksojecki/openspec) with `--store ksojecki` for work spanning two or more repositories or changing a published package. Each implementing PR links the change, and the last implementing PR archives it. Install the CLI with `npm install -g @fission-ai/openspec@2.2.0` and register the store once per machine as its [README](https://github.com/ksojecki/openspec#setup) describes.
