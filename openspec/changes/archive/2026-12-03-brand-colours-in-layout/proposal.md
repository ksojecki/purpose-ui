## Why

In a generated theme the neutral seed paints the navbar, page, cards, borders and sidebar. Primary shows only on solid buttons, links, the current menu item and the focus ring, and secondary only on tabs, create buttons and tag badges. Changing either seed barely changes how a page looks.

## What Changes

- New config field `navbarColor`: `neutral` (default, today's navbar), `primary` or `secondary`. A strong navbar takes a deep shade of that seed and a light one a pale tint; the navbar text still meets the contrast target.
- The generator rail gets a "Navbar colour" control next to "Navbar style".
- Secondary ink on headings and accents: the `Section` title, the `PageHeader` eyebrow, `SideNavSection` titles and the current `SideNavLink`'s rail marker. The docs site's section headings (`h2`) use it too.

## Impact

- `src/internal/theme-generator` (`roles.ts`, `config.ts`, new `navbarConfig.ts` and `navbarTokens.ts`, `derive.ts`), `theme-config.schema.json` and its docs copy.
- `Section`, `PageHeader`, `SideNav`, new `src/internal/roleInk.ts`.
- Docs: the generator rail, MDX `h2`, the Theming, SideNav, PageHeader and Section pages.
- Every app using `Section`, `PageHeader` or `SideNav` sees secondary-ink titles and markers. `--color-secondary-ink` meets the text target on base-100 and base-200 in every palette, so contrast holds.
- Minor version bump.
