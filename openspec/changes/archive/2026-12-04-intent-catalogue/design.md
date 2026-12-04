# Design

## Context

The docs site builds props tables from the published declarations (`docs/src/app/props/propsData`). `skills.spec.ts` already parses `SKILL.md` and checks the `## Components` lists against the exports. The `purpose-ui-skills` bin has one subcommand, `sync`.

## Goals / Non-Goals

**Goals:**

- An agent finds the right component from an intent, offline, from the installed package.

**Non-Goals:**

- Search ranking or fuzzy matching. Substring match on short intent words is enough.
- The web-projects `check:ui` rule. It belongs to that repository.

## Decisions

- **Intents come from JSDoc.** Each component carries an `@intent` tag (comma-separated words) in its JSDoc. The catalogue script reads the built declarations with the TypeScript compiler API, as the docs props tables do. A hand-written JSON file was the alternative; it drifts from the code.
- **The skill table is written by hand**, not generated, so it can group rows and add one-line advice. The test in `skills.spec.ts` keeps it honest against `catalog.json`: every row's component must exist and every catalogue intent must appear in some row.
- **Catalogue location:** `dist/catalog.json`, exported as `./catalog.json` in `package.json`. It is data, so it goes in `files` through `dist`.
- **CLI:** `catalog` reuses the existing `parseArgs` setup; it reads `dist/catalog.json` relative to the package root it already resolves.

## Risks / Trade-offs

- [A component ships without `@intent`] → The catalogue script fails the build for exported components with no `@intent` tag.
- [Intent words differ between people] → Each component can list several words (`back, return, previous page`).
