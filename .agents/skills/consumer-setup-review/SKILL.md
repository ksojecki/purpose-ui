---
name: consumer-setup-review
description: Install the packed Purpose UI package into a fresh Vite + React app by following only the Getting started and Theming guides, word for word. Counts the steps, records every place the docs are wrong, missing or harder than needed, and checks a custom palette made with purpose-ui-theme. Use before a release, after changing exports, CSS entry points or peer dependencies, or when asked whether setup is too complicated.
---

# Consumer setup review

Act as a new user who has only the published docs. Never read `src/` to work out what the docs meant; when you have to guess, that is a finding.

## Prepare

```sh
pnpm build && pnpm pack                 # produces ksojecki-purpose-ui-<version>.tgz
mkdir -p review-output
node .agents/skills/consumer-setup-review/scripts/steps.mjs > review-output/setup-steps.md
```

`steps.mjs` lists every code block in `docs/src/content/guides/getting-started.mdx` and `theming.mdx`, in order, with the sentence that introduces it. Those are the only instructions you may follow.

## Follow the steps

1. Outside the repo, create an app: `pnpm create vite@latest consumer -- --template react-ts`, then `cd consumer && pnpm install`.
2. Run each step literally. Where a step installs `@ksojecki/purpose-ui`, install the `.tgz` instead and keep the rest of the command as written.
3. Add `@tailwindcss/vite` only if the guide says so. If the app doesn't style without it, that is a finding.
4. After each step, run `pnpm build` and `pnpm dev`, and open the page. Record the step number, what you did, what happened and what you had to guess.
5. Then try the paths the guides only mention:
   - Composing the pieces (own daisyUI plugin block). Check the `@source` path works from `src/index.css` and in a pnpm workspace where `node_modules` is hoisted.
   - Forcing a scheme with `data-theme`.
   - A custom palette: write a theme config against `theme-config.schema.json`, run `pnpm exec purpose-ui-theme build <config>.json -o src/<name>.theme.css` as `README.md` describes, import the output and render a `Button`, an `Input` and an `Alert`. Note every flag or field you had to look up outside the guides.
   - Using a forms-only app without installing `react-router`. Record whether the build or runtime fails.
6. Check the installed package: `node_modules/@ksojecki/purpose-ui/README.md` links resolve, and the types for each subpath load in the editor.

## Report

Lead with the number of steps and commands it took to get a styled `Button` on screen, and how many of them needed a guess. Then list each break or detour with the guide, the step, what the user sees and the doc or package fix. Delete the temporary app afterwards.
