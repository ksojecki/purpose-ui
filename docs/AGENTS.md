# Purpose UI docs

- Package: `docs/` (`@ksojecki/purpose-ui-docs`), pre-rendered and published to npm as static files only. Dev command: `pnpm docs:dev`; port `4600`.
- The docs document the library in this checkout (`workspace:*`), built from `dist/`, so run `pnpm build` first. Add or update the page with the component change; `src/app/coverage.spec.ts` fails when an exported component has no page.
- Keep every dependency in `devDependencies`; the published package has none.
- A component page is `src/content/components/<id>.mdx` plus examples in `src/examples/<id>/*.tsx`. Frontmatter `components` lists the exports whose props tables the page shows. Props come from the built declarations, so fix prop docs in the component's JSDoc in `src/`.
- Examples default-export one component, import only public `@ksojecki/purpose-ui/<group>` subpaths and stay short; their source is shown on the page.
- MDX elements are mapped to purpose-ui components in `src/app/mdx/MdxBody.tsx`. Use Markdown in pages, not raw JSX elements.
- Check pages in every palette, light and dark, and at 375px.
