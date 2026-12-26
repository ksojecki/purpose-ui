import { describe, expect, it } from 'vitest';
import {
  condenseReadings,
  keepPlottablePoints,
  logDecadeAxis,
  logTickLabel,
  mergeSeriesRows,
  readingsAt,
  sampleEvenly,
  seriesValueKey,
  wholeNumbersWithin,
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

function scatter(name: string, ...values: Array<[number, number]>): ChartSeries {
  return { name, kind: 'points', points: values.map(([x, y]) => ({ x, y })) };
}

describe('repeated x values', () => {
  const first = scatter('A', [1, 10], [1, 11]);
  const second = scatter('B', [1, 20], [1, 21], [1, 22], [2, 30]);

  it('puts the nth point of every series in the nth row', () => {
    expect(mergeSeriesRows([first, second])).toEqual([
      { x: 1, [seriesValueKey(0)]: 10, [seriesValueKey(1)]: 20 },
      { x: 1, [seriesValueKey(0)]: 11, [seriesValueKey(1)]: 21 },
      { x: 1, [seriesValueKey(0)]: null, [seriesValueKey(1)]: 22 },
      { x: 2, [seriesValueKey(0)]: null, [seriesValueKey(1)]: 30 },
    ]);
  });

  it('reads every value at an x in series order', () => {
    const all = [first, second];

    expect(readingsAt(mergeSeriesRows(all), all, 1).map((reading) => reading.value)).toEqual([
      10, 11, 20, 21, 22,
    ]);
  });
});

function readingOf(dataKey: string, value: number) {
  return { dataKey, name: dataKey, value };
}

describe('condenseReadings', () => {
  it('lists up to twelve readings one by one', () => {
    const readings = Array.from({ length: 12 }, (_, index) => readingOf('series0', index));

    expect(condenseReadings(readings)).toBe(readings);
  });

  it('gives a series with repeated values one line above twelve readings', () => {
    const repeated = Array.from({ length: 30 }, (_, index) => readingOf('series0', 30 - index));

    expect(condenseReadings([...repeated, readingOf('series1', 7)])).toEqual([
      { dataKey: 'series0', name: 'series0', value: '1 – 30 (×30)' },
      readingOf('series1', 7),
    ]);
  });
});

describe('wholeNumbersWithin', () => {
  it('lists the whole numbers inside a range, thinned to at most nine', () => {
    expect(wholeNumbersWithin([2024.5, 2026.5])).toEqual([2025, 2026]);
    expect(wholeNumbersWithin([0, 1000]).length).toBeLessThanOrEqual(9);
  });

  it('ends for numbers so large that adding the step changes nothing', () => {
    expect(wholeNumbersWithin([1e18, 1e18 + 256]).length).toBeLessThanOrEqual(9);
  });

  it('gives no ticks for a bound that is not finite', () => {
    expect(wholeNumbersWithin([0, Number.POSITIVE_INFINITY])).toEqual([]);
    expect(wholeNumbersWithin([Number.NaN, 1])).toEqual([]);
  });
});

describe('sampleEvenly', () => {
  it('returns 100 rows unchanged', () => {
    const rows = rowsOf(100);

    expect(sampleEvenly(rows, TABLE_ROW_LIMIT)).toBe(rows);
  });

  it('samples 101 rows down to 100, keeping the first and the last', () => {
    const sampled = sampleEvenly(rowsOf(101), TABLE_ROW_LIMIT);

    expect(sampled).toHaveLength(TABLE_ROW_LIMIT);
    expect(sampled[0]?.x).toBe(0);
    expect(sampled.at(-1)?.x).toBe(100);
  });

  it('samples 5000 rows down to 100 evenly spaced rows', () => {
    const sampled = sampleEvenly(rowsOf(5000), TABLE_ROW_LIMIT);

    expect(sampled).toHaveLength(TABLE_ROW_LIMIT);
    expect(sampled[0]?.x).toBe(0);
    expect(sampled.at(-1)?.x).toBe(4999);
    expect(new Set(sampled.map((row) => row.x)).size).toBe(TABLE_ROW_LIMIT);
  });
});
