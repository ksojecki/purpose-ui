# Design

## Context

See proposal.md for motivation. Current state relevant to the approach:

- Every built-in palette and the theme generator define `--chart-1` to `--chart-6` (`src/internal/theme-generator/chartTokens.ts`). `src/internal/chartColour.ts` maps a series position to a token, wraps after six and falls back to `--color-neutral`. `Legend` already uses it.
- `react-router` is an optional peer: `peerDependenciesMeta`, an external regex in `vite.config.mts`, a note by subpath in the docs.
- `scripts/buildCatalog.mjs` and the docs coverage and skill tests find export groups from `dist/*/index.d.ts`, so a new group needs no change there.

Behaviour of Recharts 3.11.3 checked in a throwaway jsdom script:

- `accessibilityLayer` (on by default) makes the chart `<svg>` focusable with `role="application"`, moves through data with the left and right arrows and shows the tooltip in a `role="status"` region. It passes `aria-label` to the `<svg>`. It offers no list of the data.
- With a separate `data` array per series, keyboard navigation walks one series and then the next, out of x order. With one shared row array it moves through x in order.
- `<Scatter>` is clipped to the plot area, so a point on the edge of a fixed domain is cut in half. `<Line>` honours `clipDot: false` only for object-form `dot` props, so it clips custom dots.
- The built-in legend labels each icon "<name> legend icon".
- `recharts` declares `react-is` as a required peer, so npm and pnpm install it with `recharts`.

## Goals / Non-Goals

**Goals:** the source component's behaviour, readable in every palette, usable with keyboard and screen reader, no cost for apps that skip charts.

**Non-Goals:** other chart types, zoom, series toggling, axis titles, custom number formats, per-series colours, changes to the chart tokens.

## Decisions

- **Subpath `./charts`, group `ui-charts`.** Putting it in `data` would make `DataTable` users resolve `recharts`, because a bundler resolves every static import of an entry.
- **Only `recharts` in our optional peers.** `react-is` is not listed: our code does not import it and `recharts` asks for it itself. Alternative (list both) adds a second entry to keep in step with `recharts`.
- **Files:** `src/charts/index.ts`, `src/charts/LineChart/{LineChart.tsx,ChartDataTable.tsx,seriesMarks.tsx,chartSeries.ts,index.ts}` with specs. `chartSeries.ts` holds the pure functions: point filtering, log decade axis, row merge, table sampling. `seriesMarks.tsx` holds the dashes, marker shapes, legend swatch and marker layer.
- **One row array for the whole chart.** Rows are sorted by x, one value column per series. The nth point of a series at an x goes to the nth row of that x, so repeated x values add only as many rows as needed. Lines use `connectNulls`, so a line is drawn through its points in x order.
- **Points series are a `<Line>` with no stroke**, which gives them the tooltip and keyboard steps. Our `SeriesMarkers` layer draws their markers from the axis scales, so points on the edge of a fixed domain stay whole. It skips points outside a fixed domain.
- **The x axis without `xDomain` spans the data**, from the smallest x to the largest.
- **Whole-year ticks for integer x.** When every x is an integer, the x axis sets `allowDecimals` to false, so the default ticks fall on 2025 and 2026 instead of 2025.25. Fractional x values keep Recharts' decimal ticks. With a fixed `xDomain`, `allowDecimals` false would stretch a fractional range to the next whole tick, so the chart keeps decimals on and passes the whole numbers inside the range as ticks, at most about eight.
- **Every value at an x in the tooltip.** Recharts gives the tooltip one row, and the pointer cannot reach a middle row among several with the same x. The chart passes `DefaultTooltipContent` every value at that x. Above twelve values a series with several of them gets one line, `lowest – highest (×count)`, because the tooltip takes no pointer events and cannot scroll. With repeated x values, each of those rows is still one arrow key step and shows the same values.
- **Series order in the tooltip.** Recharts sorts tooltip items by name by default. The chart sorts them by series index, read from the value key as a number so that series 10 follows series 9. The tooltip, the status text, the legend and the table then agree.
- **A line series with a single plottable point shows a dot**, otherwise it is invisible.
- **Identity does not rely on colour.** Colour is `chartColour(index)`. Without colour a series is known by its place in a group of four and by its group. A line takes one of four dashes for its place; lines five to eight add circle markers and nine to twelve square markers, on at most eight evenly spaced points. A points series takes one of four shapes for its place and is solid, hollow or ringed by group. Twelve series of one kind differ, also in the grey print palette. Alternative (twelve dash patterns) cannot be told apart in a 28px legend swatch.
- **Library `Legend` above the plot, Recharts legend unused.** It gives a list with `base-content` text and takes a `swatch` for the dash or shape. Shown for two or more series.
- **Title:** `Heading level={2} size="label"` with the heading ink used by `Section`, inside a `<section>` named by it. The block is unboxed.
- **Log axis:** ticks and domain come from whole decades, labels are powers of ten with superscript exponents. Data spanning less than two decades gets an extra decade below. A `yDomain` with both ends above zero sets the range, and ticks are the powers of ten inside it; with fewer than two of them, the two bounds are ticks too. A `yDomain` with an end at or below zero is ignored on a log axis. The source component takes ticks from the data even with a `yDomain`, and passes non-positive bounds to the scale.
- **Text alternative:** a visually hidden `<table>` captioned with `label`, a column for x and one per series. Above 100 rows it keeps 100 evenly spaced rows including the first and last, and the caption ends with "(100/N)". It renders on the server. Alternative (every row) puts thousands of nodes in the page.
- **Chart naming:** `aria-label={label}` on the chart. Recharts' `title` prop is not used because it adds a hover tooltip over the whole plot.
- **No animation:** `isAnimationActive={false}` on series and tooltip.
- **Sizing:** Recharts' `responsive` prop, full width, 16rem high.
- **Theme:** text `--color-base-content`, grid and axes `--color-base-300`, tooltip `--color-base-100`. No Tactile-only look; Default visuals of other components do not change.

## Risks / Trade-offs

- [In light mode `--chart-5` is 2.2 to 2.4:1 on `base-100` in all four palettes and `--chart-2` is 2.9 to 3.1:1, below the 3:1 of WCAG 1.4.11] → dash and shape patterns, `base-content` text and the table. Darkening the tokens also changes `Legend` and `Avatar`, so it belongs in a separate change.
- [The print palette is grey and `--chart-5` is 1.5:1 on white] → patterns keep series apart; printing is checked in the screenshots.
- [A tooltip at one x lists only series that have a point there] → accepted; the source component behaves the same way.
- [Recharts draws nothing on the server or in jsdom without a size] → the table and heading render; specs stub `ResizeObserver` and the element size.
- [Arrow keys stop silently on points outside a narrower `xDomain`] → the keys skip those points and announce nothing for them; the table still lists every point.
- [Recharts throttles pointer and key events] → specs wait for the update.
