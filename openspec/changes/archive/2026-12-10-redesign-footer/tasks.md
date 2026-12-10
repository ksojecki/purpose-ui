## 1. Component implementation

- [x] 1.1 Redesign `src/layout/Footer.tsx` as a quiet `PageContainer`-aligned bar with `width?: PageContainerWidth`, quiet links and actions, responsive narrow stacking, and left-aligned `sections` columns with `role="list"`.
- [x] 1.2 Forward `width` from `src/layout/PublicLayout.tsx` to `Footer` and pass `width="wide"` in `docs/src/app/layout/SiteLayout.tsx`.
- [x] 1.3 Update `src/layout/Footer.spec.tsx` and `src/layout/PublicLayout.spec.tsx` to cover width alignment, `role="list"` sections, actions, and link rendering.

## 2. Docs, changeset, and verification

- [x] 2.1 Update `docs/src/content/components/public-layout.mdx` and `docs/src/examples/public-layout/footer.tsx`.
- [x] 2.2 Add a `minor` changeset for `@ksojecki/purpose-ui`.
- [x] 2.3 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm docs:test`, `pnpm pack`, and `pnpm test:bins`.
- [x] 2.4 Capture inspected light, dark, and 375px screenshots under `docs/screenshots/footer-redesign/`.
