---
name: docs-site-audit
description: Audit the built docs site in every palette, light and dark, at 375px and 1280px. Flags horizontal overflow, text that fails contrast, text under 13px, console errors and broken links, and writes a screenshot contact sheet. Use before a release, after a docs, MDX mapping, theme or layout change, or when asked to review how the library looks.
---

# Docs site audit

The docs are the first thing people see of Purpose UI. This skill checks every page the way a visitor sees it, instead of the few pages someone remembers to open.

## Run it

1. Build the package and the docs, then serve the pre-rendered output on port 4600:

   ```sh
   pnpm build && pnpm docs:build
   pnpm --filter @ksojecki/purpose-ui-docs exec vite preview --outDir dist/client --port 4600
   ```

   If Chromium is missing, run `pnpm exec playwright install chromium` once.

2. In another shell, from the repo root:

   ```sh
   node .agents/skills/docs-site-audit/scripts/audit.mjs
   ```

   The script crawls every link under the base URL, then loads each page in 4 palettes × 2 schemes × 2 widths. It sets the palette through the same `ui-docs-theme` storage entry the docs theme picker uses. Useful flags: `--base https://sojecki.pl/ui/next/` (audit the deployed site), `--pages /,/getting-started/`, `--palettes generic`, `--widths 375`, `--no-screenshots` (much faster), `--out DIR`.

3. Read `review-output/docs-site-audit/summary.md`, then open `index.html` (the contact sheet) and look at the screenshots for every page the summary flags. `report.json` holds every measurement.

`review-output/` is ignored by git.

## What the script flags

- **Overflow**: the page is wider than the viewport. The first unclipped element that sticks out is named, so code blocks inside `overflow-x: auto` containers are not reported.
- **Contrast**: text whose colour, composited over its painted background, is below 4.5:1 (3:1 for large text). Text over images is counted as unknown and skipped. Example previews with disabled controls are skipped.
- **Text under 13px**: grouped by size and element, so the same nav link isn't listed 60 times.
- **Console errors** and **broken links** (internal pages and every external link found, checked with `GET`).

## What to check by eye

The numbers miss what makes a page look sloppy. For each flagged page, and for at least Overview, Getting started, Theming and one component page in every palette, check:

- Code blocks: background, highlighting, a copy button and horizontal scroll, matching the `Example` code panel in `docs/src/app/examples/Example.tsx`.
- Mobile: the docs navigation is reachable from the top of the page, not only after the content.
- Nesting: no more than one framed box inside another (the repo default is unboxed; see `AGENTS.md`).
- Repetition: version strings, badges or headings that appear several times on one screen.
- Dark mode: shadows and textures that read as dirt, and borders that disappear.

## Report

Write findings as a ranked list: the problem, the pages and themes it affects, the cause (file and line) and the fix. Separate measured failures from matters of taste. Don't fix anything in the same pass unless asked.
