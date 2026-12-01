---
name: component-api-review
description: Review the public props of every Purpose UI component from the built declarations. Flags components with too many props, several style axes that overlap (purpose, tone, variant, appearance), the same prop name with different types, inconsistent naming, long required-prop lists and undocumented props, then proposes composition instead of more props. Use before adding props to a component, before a release, or when asked whether the API is too complicated.
---

# Component API review

The repo rule is "keep props simple, prefer composition". This skill measures how far the published API has drifted from that and suggests the smallest changes that bring it back.

## Run it

```sh
pnpm build
pnpm --filter @ksojecki/purpose-ui-docs props
node .agents/skills/component-api-review/scripts/props-report.mjs
```

Pass `--max 8` to change the prop-count threshold (default 10).

`docs/src/generated/props.json` comes from the published `.d.ts` files, so the report shows what consumers see, after `Omit` and inherited HTML attributes are removed.

## Read the report

For each section, open the component source and decide whether the finding is real:

1. **More than `--max` props.** Look for props that are only used together (they belong in a sub-component or a slot), booleans that switch between layouts (split into two components), and label props that exist only for i18n (group them in one `labels` object or take `children`).
2. **Several style axes.** A caller should pick one thing. When `purpose` resolves to `tone` + `variant`, check whether `tone` and `variant` are still needed as public props, whether values such as `ghost` sit on the right axis, and whether the docs show which one wins.
3. **Same name, different types.** `size`, `tone`, `purpose`, `label` and `title` should mean the same thing everywhere. Different literal unions are fine when they are subsets of one shared type; flag `string` in one place and `ReactNode` in another.
4. **Naming patterns.** Pairs like `rejectLabel` and `rejectText`, `isLoading` and `loading`, and negative booleans (`noX`, `hideX`, `disableX`).
5. **Required props.** More than two required props besides `children` usually means the component asks the caller for things it could default (labels, ids) or does two jobs.
6. **Undocumented props.** These render as empty rows in the docs props tables. Fix them in the JSDoc in `src/`.

Also check by reading the source, since the declarations don't show it:

- Defaults: is the default the common case? Is it written as `@default` in the JSDoc?
- Peer dependencies: does importing one group subpath pull in `react-router` or other heavy peers it doesn't need (`dist/<group>/*.js` imports)?
- Controlled and uncontrolled: does every `value` + `onChange` pair also accept `defaultValue`?

## Report

For each component worth changing, give the current props, the proposed API as a short TSX example, and the migration cost (breaking or not). API changes go through OpenSpec (`/openspec-propose`) before any code.
