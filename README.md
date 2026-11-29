# @ksojecki/purpose-ui

React components and daisyUI themes with semantic `purpose` props: buttons, forms, tables, feedback, navigation, overlays and page layout.

Documentation, with live examples and props for every component: [sojecki.pl/ui](https://sojecki.pl/ui/).

## Install

Stable releases are on npmjs:

```sh
pnpm add @ksojecki/purpose-ui react react-dom react-router daisyui tailwindcss
```

Peer dependencies: `react` and `react-dom` ^19, `react-router` ^8, `daisyui` ^5.6.0, `tailwindcss` ^4. The package is ESM only. `FormField` takes the result of react-hook-form's `register()` but does not depend on that package.

### Development builds

Builds from the `next` branch are published to GitHub Packages only, as `<next version>-next.<UTC timestamp>` under the `next` dist-tag. To use them, add the scope to your project's `.npmrc`:

```ini
@ksojecki:registry=https://npm.pkg.github.com
```

and the token reference to your user `~/.npmrc`:

```ini
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Set `NODE_AUTH_TOKEN` to a GitHub personal access token (classic) with `read:packages`. In GitHub Actions, use `GITHUB_TOKEN` with `packages: read` after granting the workflow repository access in the package settings. Pin an exact version (`pnpm add @ksojecki/purpose-ui@next` records it); dev versions exist only on GitHub Packages, so a missing scope mapping fails the install instead of silently installing a stable build. Stable versions are mirrored there too.

Before `0.2.0` the package was `@ksojecki/ui` on GitHub Packages. Replace the dependency and change imports from `@ksojecki/ui/<group>` to `@ksojecki/purpose-ui/<group>`; exports, components and props are unchanged.

## Set up styles

In your app's main stylesheet, import Tailwind, then one palette entry:

```css
@import 'tailwindcss';
@import '@ksojecki/purpose-ui/styles/generic.css';
```

Each entry loads daisyUI with its built-in themes off, the shared rules from `theme.css` (including the Karla font and motion utilities), one palette, and a Tailwind `@source` for the built components, so their classes are generated.

Palettes: `generic`, `budget`, `traffic`, `roadsign`. Each defines a light theme `<name>` and a dark theme `<name>-dark`. With no `data-theme` on `<html>`, the OS colour scheme decides. Set `data-theme="<name>"` or `"<name>-dark"` to force one. Use exactly one entry.

To compose the pieces yourself, import `@ksojecki/purpose-ui/theme.css` and one `@ksojecki/purpose-ui/themes/<name>.css` after `@plugin 'daisyui' { themes: false; }`, and add `@source '../node_modules/@ksojecki/purpose-ui/dist';`.

## Use

Import from a group subpath, never from the package root.

```tsx
import { Button } from '@ksojecki/purpose-ui/actions';
import { Alert } from '@ksojecki/purpose-ui/feedback';

export function Example() {
  return (
    <>
      <Alert purpose="success">Saved.</Alert>
      <Button purpose="save" type="submit">
        Save
      </Button>
    </>
  );
}
```

Choose a `purpose` (`ActionPurpose`, `StatusPurpose`, `BadgePurpose`), not a colour. `tone` and `variant` are escape hatches. Keep colours in theme tokens; do not use hex values or palette classes.

`Link`, `NavMenu`, `Menu` and the consent components render `react-router` links, so mount them inside a router.

## Icons

`@ksojecki/purpose-ui/icons` re-exports the whole [Tabler icon set](https://react-icons.github.io/react-icons/icons/tb/) from `react-icons/tb` (`TbPlus`, `TbTrash`, `TbBrandGoogle`, and the rest) plus the `IconType` type. `react-icons` is external and the package marks its JavaScript as side-effect free, so a bundler keeps only the icons you import. Import by name; do not use `import * as icons`, which pulls in all of them.

## Components

- `actions`: `Button`, `ButtonGroup`, `IconButton`, `EditButton`/`NewButton`/`DeleteButton`
- `forms`: `Field`, `FormField`, `FormActions`, `Input`, `Select`, `Textarea`, `Checkbox`, `Radio`/`RadioGroup`, `Switch`, `Range`, `FileInput`, `DatePicker`, `TimePicker`, `SegmentedControl`, `FilterBar`, `FilterRow`
- `feedback`: `Alert`, `Badge`, `Toast`, `Progress`, `Spinner`, `Skeleton`, `Tooltip`, `ConfirmDeletePanel`, `EmptyState`
- `typography`: `Heading`, `Paragraph`, `Prose`
- `layout`: `Page`, `PageContainer`, `PageHeader`, `Section`, `Card`, `Divider`, `Disclosure`, `BottomSheet`
- `navigation`: `Link`, `Menu`, `Dropdown`, `NavMenu`
- `overlays`: `ModalWindow`, `NativeDialog`, `ConsentBanner`, `ConsentSettings`
- `data`: `DataTable`, `Table`, `Metric`/`MetricGroup`
- `icons`: the Tabler icon set

Motion utilities (`animate-fade-in`, `animate-slide-up`, `animate-scale-in`) come from `theme.css` and switch off under `prefers-reduced-motion`.

## License

MIT

## Working in this repository

Use Node 26 and pnpm 12. The repository pins their versions in `.node-version` and `package.json`.

Run `pnpm install --frozen-lockfile && pnpm dev:docs`, then open [localhost:4400](http://localhost:4400). The docs site in `docs/` is built with Astro, loads components from source and previews all four palettes in light and dark. It is not included in the package tarball. `pnpm build:docs` builds it; set `DOCS_BASE=/ui/` to serve it under a path.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
pnpm pack
```

Vite builds the ESM entry points, and TypeScript emits the declarations alongside them in `dist/`. Specs run in Vitest with jsdom. See [AGENTS.md](./AGENTS.md) for contribution conventions.

## Releases

Work lands on `next`, the default PR branch. A PR that changes the published library includes a changeset (`pnpm changeset`).

- **Dev build:** each push to `next` with pending changesets publishes `<version>-next.<timestamp>` to GitHub Packages under `next`. The version is calculated from the pending changesets and is not committed. Publishing fails if `main` is not merged into `next`, or if the new version would sort below the current `next` build (for example after reverting the only `minor` changeset); add a changeset with a bump at least as large.
- **Promotion:** open a PR from `next` to `main` and merge it with a merge commit, not squash, so `main` stays an ancestor of `next`.
- **Stable release:** on `main`, the release workflow opens a Version packages PR that bumps the version and writes `CHANGELOG.md`. Merging it publishes the version to npmjs with provenance, mirrors the same tarball to GitHub Packages, and creates the `v<version>` GitHub release. Re-running a failed release publishes only what is missing. Other pushes to `main` publish nothing.
- **Hotfix:** branch from `main`, add a changeset, merge into `main`, then merge the Version packages PR.
- **Back-merge:** after every push to `main`, the release workflow opens a PR merging `main` into `next` (or leaves the open one, which follows `main`). Merge it with a merge commit; until then dev builds fail the ancestry check.

Owner setup: the `npm` environment (branch `main`) and the `github-packages` environment (branches `main`, `next`), the npmjs trusted publisher for `ksojecki/purpose-ui` and `release.yml` with environment `npm`, and "Allow GitHub Actions to create and approve pull requests" in Actions settings. Grant consuming repositories Actions read access in the GitHub Packages settings of `@ksojecki/purpose-ui`.
