import { useId } from 'react';
import {
  CartesianGrid,
  DefaultTooltipContent,
  Line,
  LineChart as RechartsLineChart,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';
import { Legend } from '../../data/Legend';
import { chartColour } from '../../internal/chartColour';
import { HEADING_INK_TEXT } from '../../internal/layoutInk';
import { Heading } from '../../typography/Heading';
import { Paragraph } from '../../typography/Paragraph';
import { ChartDataTable } from './ChartDataTable';
import {
  condenseReadings,
  keepPlottablePoints,
  logDecadeAxis,
  logTickLabel,
  mergeSeriesRows,
  readingsAt,
  seriesIndexFromValueKey,
  seriesValueKey,
  wholeNumbersWithin,
  type ChartRow,
  type ChartSeries,
  type YScale,
} from './chartSeries';
import { hasMarkers, seriesDash, SeriesMarkers, SeriesSwatch } from './seriesMarks';

export interface LineChartProps {
  /** Visible title, and the accessible name of the section, the plot and the table. */
  label: string;
  /** Series to draw. Non-finite points, and on a log scale points with y at or below zero, are left out. */
  series: ChartSeries[];
  /**
   * Fixed range of the x axis.
   *
   * @default the smallest and largest x
   */
  xDomain?: [number, number];
  /**
   * Fixed range of the y axis; data outside it is clipped. A log scale ignores a range with an end at or below zero.
   *
   * @default from the data
   */
  yDomain?: [number, number];
  /** Ticks of the x axis. */
  xTicks?: number[];
  /**
   * `log` is base 10, with ticks at powers of ten.
   *
   * @default 'linear'
   */
  yScale?: YScale;
  /**
   * Text shown in place of the plot when there is nothing to plot.
   *
   * @default 'No data'
   */
  emptyLabel?: string;
}

const AXIS_LINE = { stroke: 'var(--color-base-300)' };
const AXIS_TICK = { fill: 'var(--color-base-content)', fontSize: 12 };
const TOOLTIP_TEXT = { color: 'var(--color-base-content)' };
const TOOLTIP_BOX = {
  backgroundColor: 'var(--color-base-100)',
  border: '1px solid var(--color-base-300)',
  ...TOOLTIP_TEXT,
};

/** Replaces Recharts' own dot, which it draws for one-row data even with `dot={false}`. */
function renderNoDot() {
  return <g />;
}

interface PlotProps extends Pick<LineChartProps, 'label' | 'xDomain' | 'yDomain' | 'xTicks'> {
  series: ChartSeries[];
  rows: ChartRow[];
  isLog: boolean;
}

/** allowDecimals false would stretch a fixed fractional xDomain to the next whole tick, so that case gets explicit whole ticks. */
function xAxisTicksFor(
  xDomain: [number, number] | undefined,
  xTicks: number[] | undefined,
  integerX: boolean,
): number[] | undefined {
  if (xTicks !== undefined) {
    return xTicks;
  }

  if (integerX && xDomain !== undefined) {
    return wholeNumbersWithin(xDomain);
  }

  return undefined;
}

/** Recharts hands the tooltip one row, but points with a repeated x sit in several. */
function tooltipContent(rows: ChartRow[], series: ChartSeries[]) {
  return function renderTooltip(props: TooltipContentProps) {
    const readings = condenseReadings(readingsAt(rows, series, Number(props.label))).map(
      (reading) => ({
        ...reading,
        graphicalItemId: reading.dataKey,
      }),
    );

    return <DefaultTooltipContent {...props} payload={readings} />;
  };
}

function Plot({ label, series, rows, isLog, xDomain, yDomain, xTicks }: PlotProps) {
  const integerX = rows.every((row) => Number.isInteger(row.x));
  const logAxis = isLog
    ? logDecadeAxis(
        series.flatMap((item) => item.points.map((point) => point.y)),
        yDomain,
      )
    : undefined;
  const yBounds = logAxis?.domain ?? yDomain;

  return (
    <RechartsLineChart
      aria-label={label}
      data={rows}
      margin={{ top: 8, right: 16, bottom: 0, left: 0 }}
      responsive
      style={{ width: '100%', height: '16rem' }}
    >
      <CartesianGrid stroke="var(--color-base-300)" />
      <XAxis
        allowDataOverflow={xDomain !== undefined}
        allowDecimals={xDomain !== undefined || !integerX}
        axisLine={AXIS_LINE}
        dataKey="x"
        domain={xDomain ?? ['dataMin', 'dataMax']}
        tick={AXIS_TICK}
        tickLine={AXIS_LINE}
        ticks={xAxisTicksFor(xDomain, xTicks, integerX)}
        type="number"
      />
      <YAxis
        allowDataOverflow={yBounds !== undefined}
        axisLine={AXIS_LINE}
        domain={yBounds}
        interval={0}
        scale={isLog ? 'log' : 'auto'}
        tick={AXIS_TICK}
        tickFormatter={isLog ? logTickLabel : undefined}
        tickLine={AXIS_LINE}
        ticks={logAxis?.ticks}
        type="number"
        width="auto"
      />
      <Tooltip
        content={tooltipContent(rows, series)}
        contentStyle={TOOLTIP_BOX}
        isAnimationActive={false}
        itemSorter={(item) => seriesIndexFromValueKey(item.dataKey)}
        itemStyle={TOOLTIP_TEXT}
        labelStyle={TOOLTIP_TEXT}
      />
      {series.map((item, index) => (
        <Line
          activeDot={{ fill: chartColour(index) }}
          connectNulls
          dataKey={seriesValueKey(index)}
          dot={renderNoDot}
          isAnimationActive={false}
          key={seriesValueKey(index)}
          name={item.name}
          stroke={item.kind === 'line' ? chartColour(index) : 'none'}
          strokeDasharray={seriesDash(index)}
          strokeWidth={2}
        />
      ))}
      {series.map((item, index) =>
        hasMarkers(item, index) ? (
          <SeriesMarkers
            index={index}
            key={seriesValueKey(index)}
            series={item}
            xDomain={xDomain}
            yDomain={yBounds}
          />
        ) : null,
      )}
    </RechartsLineChart>
  );
}

/**
 * Named series as lines or points on numeric axes, with a linear or logarithmic y axis. The plot is
 * moved through with the arrow keys, and a hidden table gives the same values as text. Needs the
 * optional peer `recharts`.
 *
 * @example
 * ```tsx
 * <LineChart
 *   label="Balance"
 *   series={[{ name: 'Savings', kind: 'line', points: [{ x: 2025, y: 100 }, { x: 2026, y: 140 }] }]}
 *   xTicks={[2025, 2026]}
 * />
 * ```
 *
 * @intent line chart, scatter plot, graph, time series, log scale
 */
export function LineChart({
  label,
  series,
  yScale = 'linear',
  emptyLabel = 'No data',
  ...axes
}: LineChartProps) {
  const headingId = useId();
  const plottable = series.map((item) => ({
    ...item,
    points: keepPlottablePoints(item.points, yScale),
  }));
  const rows = mergeSeriesRows(plottable);

  return (
    <section aria-labelledby={headingId} className="relative flex min-w-0 flex-col gap-3">
      <Heading className={HEADING_INK_TEXT} id={headingId} level={2} size="label">
        {label}
      </Heading>
      {rows.length === 0 ? (
        <Paragraph tone="muted">{emptyLabel}</Paragraph>
      ) : (
        <>
          {series.length > 1 ? (
            <Legend
              items={series.map((item, index) => ({
                label: item.name,
                swatch: <SeriesSwatch index={index} kind={item.kind} />,
              }))}
            />
          ) : null}
          <Plot {...axes} isLog={yScale === 'log'} label={label} rows={rows} series={plottable} />
          <ChartDataTable label={label} rows={rows} series={plottable} />
        </>
      )}
    </section>
  );
}
