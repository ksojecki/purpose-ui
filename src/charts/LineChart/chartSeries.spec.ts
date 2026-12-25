import { describe, expect, it } from 'vitest';
import {
  keepPlottablePoints,
  logDecadeAxis,
  logTickLabel,
  mergeSeriesRows,
  sampleRows,
  seriesValueKey,
  TABLE_ROW_LIMIT,
  type ChartRow,
  type ChartSeries,
} from './chartSeries';

const mixed = [
  { x: 0, y: 4 },
  { x: 1, y: 0 },
  { x: 2, y: -3 },
  { x: 3, y: Number.NaN },
  { x: Number.POSITIVE_INFINITY, y: 1 },
];

function rowsOf(count: number): ChartRow[] {
  return Array.from({ length: count }, (_, index) => ({
    x: index,
    [seriesValueKey(0)]: index * 2,
  }));
}

describe('keepPlottablePoints', () => {
  it('keeps every point with finite coordinates on a linear scale', () => {
    expect(keepPlottablePoints(mixed, 'linear')).toEqual([
      { x: 0, y: 4 },
      { x: 1, y: 0 },
      { x: 2, y: -3 },
    ]);
  });

  it('drops zero, negative and non-finite values on a log scale', () => {
    expect(keepPlottablePoints(mixed, 'log')).toEqual([{ x: 0, y: 4 }]);
  });

  it('returns an empty list for an empty series', () => {
    expect(keepPlottablePoints([], 'log')).toEqual([]);
  });
});

describe('logDecadeAxis', () => {
  it('rounds a wide range out to whole decades with at most seven ticks', () => {
    const axis = logDecadeAxis([1e-30, 1e30]);

    expect(axis.domain).toEqual([1e-30, 1e31]);
    expect(axis.ticks.length).toBeLessThanOrEqual(7);
    expect(axis.ticks).toContain(1e-30);
  });

  it('gives a range of at least two decades for empty or single-value input', () => {
    expect(logDecadeAxis([])).toEqual({ domain: [1, 100], ticks: [1, 10, 100] });
    expect(logDecadeAxis([1000]).domain).toEqual([100, 10_000]);
    expect(logDecadeAxis([5, 5]).domain[0]).toBeLessThan(5);
  });

  it('ignores zero, negative and non-finite values', () => {
    expect(logDecadeAxis([0, -5, Number.NaN, 10, 100])).toEqual(logDecadeAxis([10, 100]));
  });

  it('uses a fixed positive domain and ticks at the powers of ten inside it', () => {
    expect(logDecadeAxis([5], [0.001, 10])).toEqual({
      domain: [0.001, 10],
      ticks: [0.001, 0.01, 0.1, 1, 10],
    });
  });

  it('keeps a fixed domain with one power of ten inside it ticked at both ends', () => {
    expect(logDecadeAxis([], [2, 50])).toEqual({ domain: [2, 50], ticks: [2, 10, 50] });
  });

  it('keeps a fixed domain with no power of ten inside it ticked at both ends', () => {
    expect(logDecadeAxis([], [2, 5])).toEqual({ domain: [2, 5], ticks: [2, 5] });
  });

  it('ignores a fixed domain with an end at or below zero and uses the data', () => {
    expect(logDecadeAxis([10, 100], [0, 1000])).toEqual(logDecadeAxis([10, 100]));
    expect(logDecadeAxis([10, 100], [-1, 1000])).toEqual(logDecadeAxis([10, 100]));
  });
});

describe('logTickLabel', () => {
  it('writes powers of ten with superscript exponents', () => {
    expect(logTickLabel(1e-30)).toBe('10⁻³⁰');
    expect(logTickLabel(1)).toBe('10⁰');
    expect(logTickLabel(1000)).toBe('10³');
  });

  it('writes other ticks as plain numbers', () => {
    expect(logTickLabel(0.5)).toBe('0.5');
  });
});

describe('mergeSeriesRows', () => {
  it('sorts rows by x for unsorted input and does not change the input', () => {
    const series: ChartSeries[] = [
      {
        name: 'A',
        kind: 'line',
        points: [
          { x: 3, y: 30 },
          { x: 1, y: 10 },
        ],
      },
    ];
    const copy = structuredClone(series);

    expect(mergeSeriesRows(series)).toEqual([
      { x: 1, [seriesValueKey(0)]: 10 },
      { x: 3, [seriesValueKey(0)]: 30 },
    ]);
    expect(series).toEqual(copy);
  });

  it('keeps every point when one series repeats an x value', () => {
    const series: ChartSeries[] = [
      {
        name: 'A',
        kind: 'points',
        points: [
          { x: 1, y: 10 },
          { x: 1, y: 11 },
        ],
      },
    ];

    expect(mergeSeriesRows(series)).toEqual([
      { x: 1, [seriesValueKey(0)]: 10 },
      { x: 1, [seriesValueKey(0)]: 11 },
    ]);
  });

  it('puts series with different x values in one row array with gaps', () => {
    const series: ChartSeries[] = [
      { name: 'A', kind: 'line', points: [{ x: 1, y: 10 }] },
      { name: 'B', kind: 'line', points: [{ x: 2, y: 20 }] },
    ];

    expect(mergeSeriesRows(series)).toEqual([
      { x: 1, [seriesValueKey(0)]: 10, [seriesValueKey(1)]: null },
      { x: 2, [seriesValueKey(0)]: null, [seriesValueKey(1)]: 20 },
    ]);
  });

  it('shares one row between series that have the same x', () => {
    const series: ChartSeries[] = [
      { name: 'A', kind: 'line', points: [{ x: 1, y: 10 }] },
      { name: 'B', kind: 'points', points: [{ x: 1, y: 20 }] },
    ];

    expect(mergeSeriesRows(series)).toEqual([
      { x: 1, [seriesValueKey(0)]: 10, [seriesValueKey(1)]: 20 },
    ]);
  });

  it('skips non-finite points', () => {
    const series: ChartSeries[] = [
      {
        name: 'A',
        kind: 'line',
        points: [
          { x: 1, y: Number.NaN },
          { x: 2, y: 20 },
        ],
      },
    ];

    expect(mergeSeriesRows(series)).toEqual([{ x: 2, [seriesValueKey(0)]: 20 }]);
  });
});

describe('sampleRows', () => {
  it('returns 100 rows unchanged', () => {
    const rows = rowsOf(100);

    expect(sampleRows(rows)).toBe(rows);
  });

  it('samples 101 rows down to 100, keeping the first and the last', () => {
    const sampled = sampleRows(rowsOf(101));

    expect(sampled).toHaveLength(TABLE_ROW_LIMIT);
    expect(sampled[0]?.x).toBe(0);
    expect(sampled.at(-1)?.x).toBe(100);
  });

  it('samples 5000 rows down to 100 evenly spaced rows', () => {
    const sampled = sampleRows(rowsOf(5000));

    expect(sampled).toHaveLength(TABLE_ROW_LIMIT);
    expect(sampled[0]?.x).toBe(0);
    expect(sampled.at(-1)?.x).toBe(4999);
    expect(new Set(sampled.map((row) => row.x)).size).toBe(TABLE_ROW_LIMIT);
  });
});
