# @ksojecki/purpose-ui

React components and daisyUI themes where you say what a control is for, not what colour it is.

```tsx
<Button purpose="save">Save</Button>
<Button purpose="delete">Remove</Button>
<Alert purpose="success">Saved.</Alert>
```

The theme decides how "save" and "delete" look. Change the palette, switch to dark mode or flip the style from flat to Tactile, and every screen follows without touching a component.

<p align="center">
  <img src="https://raw.githubusercontent.com/ksojecki/purpose-ui/main/docs/screenshots/readme/tactile-light.png" alt="Projects screen with navbar, filters and table in a light palette" width="300">
  &nbsp;
  <img src="https://raw.githubusercontent.com/ksojecki/purpose-ui/main/docs/screenshots/readme/tactile-dark.png" alt="The same screen in dark mode with the Tactile style" width="300">
</p>

Documentation with live examples and props for every component: [sojecki.pl/ui](https://sojecki.pl/ui/).

## Why use it

- **Semantic props.** `purpose="save"`, `purpose="warning"`, `purpose="success"`. No hex values or palette classes scattered across the app.
- **Light and dark out of the box.** Every palette ships both, and the OS setting picks one unless you force it.
- **Your own palette in a minute.** The [theme generator](https://sojecki.pl/ui/theme-generator/) builds a palette from a base colour, checks WCAG contrast for every pair the components draw, and exports a config for the `purpose-ui-theme` CLI.
- **Accessible by default.** Components are tested for keyboard and screen reader use, and motion turns off under `prefers-reduced-motion`.
- **Small bundles.** Group subpaths and side-effect-free modules mean you ship only what you import.
- **Agent-friendly.** Skills for Claude Code, Codex and Devin ship in the package, so a coding agent picks the right component and `purpose` too.

<p align="center">
  <img src="https://raw.githubusercontent.com/ksojecki/purpose-ui/main/docs/screenshots/readme/theme-generator.png" alt="Theme generator: colour wheel on the left, live preview of buttons and form controls on the right" width="720">
</p>

## Install

```sh
pnpm add @ksojecki/purpose-ui react react-dom daisyui tailwindcss react-icons
```

Peer dependencies: `react` and `react-dom` ^19, `daisyui` ^5.6.0, `tailwindcss` ^4. `react-icons` ^5.7.0 is an optional peer that only `@ksojecki/purpose-ui/tabler-icons` imports: install it for `tablerIcons`, and leave it out if you pass [your own icon set](#icons). `react-router` ^8 is an optional peer: install it (`pnpm add react-router`) only if your app uses React Router, and import `reactRouter` from `@ksojecki/purpose-ui/react-router`. Every other subpath builds and runs without it. `recharts` ^3.11.3 is also an optional peer: install it (`pnpm add recharts`) only when you import from `charts`, or the build fails. The package is ESM only. `FormField` takes the result of react-hook-form's `register()` but does not depend on that package.

## Set up styles

Add Tailwind to your build first. With Vite, `pnpm add -D @tailwindcss/vite` and add `tailwindcss()` to `plugins` in `vite.config.ts`; for other tools see [Tailwind's installation guide](https://tailwindcss.com/docs/installation). Without it the build succeeds but nothing is styled.

In your app's main stylesheet, import Tailwind, then one palette entry:

```css
@import 'tailwindcss';
@import '@ksojecki/purpose-ui/styles/generic.css';
```

Each entry loads daisyUI with its built-in themes off, the shared rules from `theme.css` (including the Inter font and motion utilities), one palette, and a Tailwind `@source` for the built components, so their classes are generated.

Palettes: `generic`, `ocean`, `forest`, `ember`. Each defines a light theme `<name>` and a dark theme `<name>-dark`. With no `data-theme` on `<html>`, the OS colour scheme decides. Set `data-theme="<name>"` or `"<name>-dark"` to force one. Use exactly one entry.

The package ships `generic` plus `ocean`, `forest` and `ember` as examples. Keep your own palette in your app's repository, generated with `purpose-ui-theme` from a JSON config (see the [theme generator](https://sojecki.pl/ui/theme-generator/)). The built-in names are reserved.

To compose the pieces yourself, import `@ksojecki/purpose-ui/theme.css` and one `@ksojecki/purpose-ui/themes/<name>.css` after `@plugin 'daisyui' { themes: false; }`, and add `@source '../node_modules/@ksojecki/purpose-ui/dist';`.

For your own palette, run `npx purpose-ui-theme init` to write a starter `purpose-ui.theme.json`, keep it in your repository, and run `npx purpose-ui-theme build purpose-ui.theme.json -o src/<name>.theme.css`. Import the generated file in place of `themes/<name>.css` in the composed setup above. See [Custom palette](https://sojecki.pl/ui/theming/#custom-palette); the [theme generator](https://sojecki.pl/ui/theme-generator/) builds and previews the config. To let users pick and keep their own theme in the browser, use `useStoredTheme` and `ThemeSettings` from `@ksojecki/purpose-ui/theming`, with `theme-init.js` to apply it before first paint (see the [theming guide](https://sojecki.pl/ui/theming/#runtime-themes)).

## Use

Import from a group subpath, never from the package root. For example, in `src/App.tsx`:

```tsx
import { Button } from '@ksojecki/purpose-ui/actions';
import { Alert } from '@ksojecki/purpose-ui/feedback';
import { PurposeUIProvider } from '@ksojecki/purpose-ui/provider';
import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';

export default function App() {
  return (
    <PurposeUIProvider icons={tablerIcons}>
      <Alert purpose="success">Saved.</Alert>
      <Button purpose="save" type="submit">
        Save
      </Button>
    </PurposeUIProvider>
  );
}
```

Put `PurposeUIProvider` at the root of the app, above error boundaries. A component that draws a built-in icon throws without it, and the type check does not report the missing provider.

Choose a `purpose` (`ActionPurpose`, `StatusPurpose`, `BadgePurpose`), not a colour. `tone` and `variant` are escape hatches. Keep colours in theme tokens; do not use hex values or palette classes.

Links are plain anchors by default. In an app on React Router, pass `reactRouter` as `router`, or every link loads a new page and `PublicLayout` renders no child route. The build and the type check do not report the missing prop.

```tsx
import { PurposeUIProvider } from '@ksojecki/purpose-ui/provider';
import { reactRouter } from '@ksojecki/purpose-ui/react-router';
import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';
import { BrowserRouter } from 'react-router';

<PurposeUIProvider icons={tablerIcons} router={reactRouter}>
  <BrowserRouter>
    <App />
  </BrowserRouter>
</PurposeUIProvider>;
```

Under the provider, components that take `to` must render inside a router.

## Icons

Components take the icons they draw from the `icons` of `PurposeUIProvider`. `tablerIcons` is the Tabler set; it needs `react-icons`. Pass it as is, replace some icons with a spread, or pass a set of your own:

```tsx
import { PurposeUIProvider } from '@ksojecki/purpose-ui/provider';
import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';
import { TbTrashFilled } from 'react-icons/tb';

const icons = { ...tablerIcons, trash: TbTrashFilled };

<PurposeUIProvider icons={icons}>
  <App />
</PurposeUIProvider>;
```

The [Icons guide](https://sojecki.pl/ui/icons/) lists the 35 names and what a set of your own must do.

## Components

- `actions`: `Button`, `ButtonGroup`, `IconButton`
- `forms`: `Field`, `FormField`, `FormActions`, `Input`, `Select`, `Textarea`, `Checkbox`, `Radio`/`RadioGroup`, `Switch`, `Range`, `FileInput`, `DatePicker`, `TimePicker`, `SegmentedControl`, `FilterBar`, `FilterRow`
- `feedback`: `Alert`, `Badge`, `Toast`, `Progress`, `Spinner`, `Skeleton`, `Tooltip`, `ConfirmDeletePanel`, `EmptyState`
- `typography`: `Heading`, `Paragraph`, `Prose`
- `layout`: `Page`, `PageContainer`, `PageHeader`, `Section`, `Card`, `Divider`, `Disclosure`, `BottomSheet`
- `navigation`: `Link`, `Menu`, `Dropdown`, `NavMenu`
- `overlays`: `ModalWindow`, `NativeDialog`, `ConsentBanner`, `ConsentSettings`
- `data`: `DataTable`, `Table`, `Metric`/`MetricGroup`
- `charts`: `LineChart`
- `provider`: `PurposeUIProvider`, the app's icons, router and colour scheme settings
- `icons`: `IconProvider` and the types of an icon set
- `tabler-icons`: `tablerIcons`

Motion utilities (`animate-fade-in`, `animate-slide-up`, `animate-scale-in`, `animate-pop-in`, `animate-toast-out`) come from `theme.css` and switch off under `prefers-reduced-motion`. Overlays, drawers and toasts animate both in and out.

## Agent skills

The package ships agent skills for Claude Code, Codex and Devin: `purpose-ui` (components, `purpose` values, layout) and `purpose-ui-theming` (styles, palettes, dark mode, custom themes). Copy the installed version's skills into your repository and check them in CI:

```sh
npx purpose-ui-skills sync                          # writes .agents/skills/purpose-ui*
npx purpose-ui-skills sync --target .claude/skills  # or wherever your agent reads skills
npx purpose-ui-skills sync --check                  # fails when the copies are stale
```

`sync` replaces only the skills it copied earlier and records them in `.purpose-ui-skills.json`; other skills in the directory stay, and it stops rather than replace a same-named skill it did not copy. Run it again after each upgrade.

The repository is also a plugin with the latest stable skills: in Claude Code, `/plugin install purpose-ui --marketplace ksojecki/purpose-ui`; in Devin, add `https://github.com/ksojecki/purpose-ui` as a plugin. Prefer the synced copy in a repository, since it matches the installed version.

### Find a component by intent

The `purpose-ui` skill opens with an "I want to" table that maps an intent ("print", "retry", "search") to a component. The package also ships `catalog.json`, which lists every exported component with its export group, intents, accepted purposes and required props. Print it, or only the entries that match a word, from the installed version:

```sh
npx purpose-ui-skills catalog                 # every component, as JSON
npx purpose-ui-skills catalog --intent back   # BackLink; exits 1 when nothing matches
```

Import it as data with `import catalog from '@ksojecki/purpose-ui/catalog.json' with { type: 'json' }`.

## Links

- [Documentation](https://sojecki.pl/ui/)
- [Changelog](https://github.com/ksojecki/purpose-ui/blob/main/CHANGELOG.md)
- [Source and issues](https://github.com/ksojecki/purpose-ui)

## License

MIT
