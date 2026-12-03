## Why

"Use on this site" was a button that copied the theme once. After each edit the reader had to click it again to see the change across the docs.

## What Changes

- "Use on this site" becomes a checkbox in the generator toolbar.
- While it is checked, every valid change is saved as the Custom palette and the site follows it.
- Unchecking switches the site back to the palette it showed before. The saved theme stays, and "Remove custom theme" in Export still clears it.

## Impact

- `docs/src/app/generator/ExportMenu.tsx`, `GeneratorToolbar.tsx` and their tests.
- Spec `ui-docs`. The published library is unchanged.
