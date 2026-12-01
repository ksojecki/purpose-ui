# Tasks

## 1. Component

- [x] 1.1 Add `src/feedback/ToastProvider.tsx` (`ToastProvider`, `useToast`) and export it from `src/feedback/index.ts`. Verify with `pnpm typecheck`.
- [x] 1.2 Add `src/feedback/ToastProvider.spec.tsx` covering every scenario in `specs/ui-feedback/spec.md`, `duration: null`, per-toast duration, `dismiss(id)` and the no-provider fallback. Verify with `pnpm test src/feedback/ToastProvider.spec.tsx`.
- [x] 1.3 Check that the dismiss button is reachable with Tab and that toasts are announced through the region.

## 2. Docs

- [x] 2.1 Add `docs/src/content/components/toast-provider.mdx` and examples, and add the exports to `skills/purpose-ui/SKILL.md`. Verify with `pnpm docs:test`.
- [x] 2.2 Check the page light and dark and at 375px.

## 3. Release

- [x] 3.1 Add a minor changeset.
- [x] 3.2 Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pack`.
