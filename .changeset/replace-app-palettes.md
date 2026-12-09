---
'@ksojecki/purpose-ui': minor
---

Breaking: the `budget`, `traffic` and `roadsign` palettes are removed. They were app palettes, so the library no longer ships them. In their place it ships `ocean` (teal and blue), `forest` (green) and `ember` (orange and red), generated with `purpose-ui-theme`. `generic` stays. Import one with `@ksojecki/purpose-ui/styles/ocean.css` (or `forest`, `ember`), or see the theming guide for a custom palette.

To keep one of the removed palettes, generate it again from its old seeds. The seeds are the light `--color-primary`, `--color-secondary`, `--color-accent` and `--color-neutral` values in the removed file, which you can read with `git show 6b414a9:themes/budget.css`. Write them to a `purpose-ui.theme.json` in your app, keeping the old name in `name`, then run:

```sh
npx purpose-ui-theme build purpose-ui.theme.json -o src/budget.theme.css
```

Import `src/budget.theme.css` in place of `styles/budget.css`, using the composed setup in the theming guide. The output is close to the old palette but not identical, because the generator derives the other tokens. The old names are no longer reserved, so the config can keep them.
