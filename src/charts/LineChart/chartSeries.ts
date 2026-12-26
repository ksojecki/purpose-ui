/** One point of a series. Both coordinates must be finite to be drawn. */
export interface ChartPoint {
  x: number;
  y: number;
}

/** `linear` draws zero and negative values; `log` (base 10) draws only values above zero. */
export type YScale = 'linear' | 'log';

/** A named set of points. A `line` joins them in ascending x order; `points` draws markers only. */
export interface ChartSeries {
  /** Name shown in the legend, the tooltip and the text alternative. */
  name: string;
  points: ChartPoint[];
  kind: 'line' | 'points';
}

/** One x value with a value per series, `null` where that series has no point. */
export interface ChartRow {
  x: number;
  [valueKey: string]: number | null;
}

export interface LogDecadeAxis {
  domain: [number, number];
  ticks: number[];
}

/** Most rows the text alternative lists; longer data is sampled down to this. */
export const TABLE_ROW_LIMIT = 100;

const MAX_LOG_TICKS = 7;
const MAX_WHOLE_TICK_STEPS = 8;
const LOG_TICK_STEPS = [1, 2, 5, 10, 20, 50, 100];

function isFinitePoint(point: ChartPoint) {
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}

function isPositiveFinite(value: number) {
  return Number.isFinite(value) && value > 0;
}

/** Log axes cannot draw zero or negative values, so those points are dropped instead of breaking the scale. */
export function keepPlottablePoints(points: ChartPoint[], yScale: YScale): ChartPoint[] {
  return points.filter((point) => isFinitePoint(point) && (yScale === 'linear' || point.y > 0));
}

/** Largest exponent n with 10^n <= value. Corrects `Math.log10` rounding near exact powers of ten. */
function powerOfTenAtOrBelow(value: number) {
  let exponent = Math.floor(Math.log10(value));

  while (Number(`1e${exponent}`) > value) {
    exponent -= 1;
  }

  while (Number(`1e${exponent + 1}`) <= value) {
    exponent += 1;
  }

  return exponent;
}

/** Smallest exponent n with 10^n >= value. */
function powerOfTenAtOrAbove(value: number) {
  const exponent = powerOfTenAtOrBelow(value);

  return Number(`1e${exponent}`) === value ? exponent : exponent + 1;
}

/** Powers of ten between two exponents, thinned so that there are at most seven ticks. */
function powerTicks(lowest: number, highest: number): number[] {
  if (highest < lowest) {
    return [];
  }

  const decades = highest - lowest;
  const step =
    LOG_TICK_STEPS.find((candidate) => Math.floor(decades / candidate) + 1 <= MAX_LOG_TICKS) ??
    LOG_TICK_STEPS[LOG_TICK_STEPS.length - 1];
  const ticks: number[] = [];

  for (let exponent = lowest; exponent <= highest; exponent += step) {
    // Number(`1e…`) gives the exact nearest double; 10 ** n can be off by one ulp.
    ticks.push(Number(`1e${exponent}`));
  }

  return ticks;
}

/** Whole decades from the data, with the top one above the largest value so the curve never starts on the edge. */
function axisFromData(values: number[]): LogDecadeAxis {
  const positive = values.filter(isPositiveFinite);
  let lowest = 0;
  let highest = 2;

  if (positive.length > 0) {
    const smallest = positive.reduce(
      (low, value) => Math.min(low, value),
      Number.POSITIVE_INFINITY,
    );
    const largest = positive.reduce((high, value) => Math.max(high, value), 0);
    lowest = powerOfTenAtOrBelow(smallest);
    highest = powerOfTenAtOrBelow(largest) + 1;
  }

  if (highest - lowest < 2) {
    lowest -= 1;
  }

  return {
    domain: [Number(`1e${lowest}`), Number(`1e${highest}`)],
    ticks: powerTicks(lowest, highest),
  };
}

/**
 * The given range, with the powers of ten inside it as ticks. A range with fewer than two powers
 * also gets its two bounds as ticks, so the axis never ends up without ticks.
 */
function axisFromDomain([lowBound, highBound]: [number, number]): LogDecadeAxis {
  const powers = powerTicks(powerOfTenAtOrAbove(lowBound), powerOfTenAtOrBelow(highBound));

  if (powers.length >= 2) {
    return { domain: [lowBound, highBound], ticks: powers };
  }

  const innerPowers = powers.filter((power) => power > lowBound && power < highBound);

  return { domain: [lowBound, highBound], ticks: [lowBound, ...innerPowers, highBound] };
}

const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** `10⁻³⁰` for a power of ten; any other tick is written as a plain number. */
export function logTickLabel(tick: number) {
  const exponent = powerOfTenAtOrBelow(tick);

  if (Number(`1e${exponent}`) !== tick) {
    return String(tick);
  }

  const superscript = String(exponent).replace(/[-\d]/g, (character) =>
    character === '-' ? '⁻' : (SUPERSCRIPT_DIGITS[Number(character)] ?? character),
  );

  return `10${superscript}`;
}

/**
 * Domain and ticks for a log y axis. A `yDomain` is used when both ends are above zero; otherwise the
 * domain is whole decades from `values`, which may contain zero or negative numbers.
 */
export function logDecadeAxis(values: number[], yDomain?: [number, number]): LogDecadeAxis {
  if (yDomain !== undefined && yDomain.every(isPositiveFinite) && yDomain[0] < yDomain[1]) {
    return axisFromDomain(yDomain);
  }

  return axisFromData(values);
}

/** Key of a series' value column in a `ChartRow`. */
export function seriesValueKey(index: number) {
  return `series${index}`;
}

/** Series index of a value key from `seriesValueKey`, read as a number so that series 10 follows series 9. */
export function seriesIndexFromValueKey(valueKey: unknown) {
  return Number(String(valueKey).slice('series'.length));
}

function createRow(x: number, seriesCount: number): ChartRow {
  const row: ChartRow = { x };

  for (let index = 0; index < seriesCount; index += 1) {
    row[seriesValueKey(index)] = null;
  }

  return row;
}

/**
 * Merges all series into one row array sorted by x. The nth point of a series at an x goes to the nth
 * row of that x, so there are only as many rows per x as the series with the most points there.
 * Non-finite points are skipped. The input is not changed.
 */
export function mergeSeriesRows(series: ChartSeries[]): ChartRow[] {
  const entries = series.flatMap((item, index) =>
    keepPlottablePoints(item.points, 'linear').map((point) => ({
      x: point.x,
      y: point.y,
      key: seriesValueKey(index),
    })),
  );

  entries.sort((first, second) => first.x - second.x);

  const rows: ChartRow[] = [];
  /** Next free row of each series within the current x, so that no row is searched twice. */
  const nextRow = new Map<string, number>();
  let firstRowOfX = 0;

  for (const entry of entries) {
    if (rows.at(-1)?.x !== entry.x) {
      firstRowOfX = rows.length;
      nextRow.clear();
    }

    const position = nextRow.get(entry.key) ?? firstRowOfX;
    nextRow.set(entry.key, position + 1);

    const row = rows[position] ?? createRow(entry.x, series.length);
    rows[position] = row;
    row[entry.key] = entry.y;
  }

  return rows;
}

/** One value of one series at an x. */
export interface Reading {
  dataKey: string;
  name: string;
  value: number;
}

/** A reading as the tooltip lists it: one value, or the range of a series' repeated values. */
export interface TooltipReading {
  dataKey: string;
  name: string;
  value: number | string;
}

/** Most values the tooltip lists one by one; twelve series with one value each still fit. */
export const TOOLTIP_VALUE_LIMIT = 12;

/**
 * Keeps the tooltip on screen: above `TOOLTIP_VALUE_LIMIT` readings, a series with several of them
 * gets one line with its lowest and highest value and their count.
 */
export function condenseReadings(readings: Reading[]): TooltipReading[] {
  if (readings.length <= TOOLTIP_VALUE_LIMIT) {
    return readings;
  }

  const bySeries = new Map<string, Reading[]>();

  for (const reading of readings) {
    const group = bySeries.get(reading.dataKey) ?? [];
    group.push(reading);
    bySeries.set(reading.dataKey, group);
  }

  return [...bySeries.values()].flatMap<TooltipReading>((group) => {
    const [first] = group;

    if (first === undefined || group.length === 1) {
      return group;
    }

    const values = group.map((reading) => reading.value);
    const lowest = values.reduce((low, value) => Math.min(low, value));
    const highest = values.reduce((high, value) => Math.max(high, value));

    return [{ ...first, value: `${lowest} – ${highest} (×${group.length})` }];
  });
}

/** Every value at an x, in series order, including repeats of one series. */
export function readingsAt(rows: ChartRow[], series: ChartSeries[], x: number): Reading[] {
  const rowsAtX = rows.filter((row) => row.x === x);

  return series.flatMap((item, index) => {
    const dataKey = seriesValueKey(index);

    return rowsAtX.flatMap((row) => {
      const value = row[dataKey];

      return typeof value === 'number' ? [{ dataKey, name: item.name, value }] : [];
    });
  });
}

/**
 * Whole numbers inside a range, at most nine of them. Each is computed from its position, so a range
 * too large for `+ step` to change the number still ends.
 */
export function wholeNumbersWithin([low, high]: [number, number]): number[] {
  if (!Number.isFinite(low) || !Number.isFinite(high)) {
    return [];
  }

  const first = Math.ceil(low);
  const step = Math.max(1, Math.ceil((high - first) / MAX_WHOLE_TICK_STEPS));
  const ticks = new Set<number>();

  for (let position = 0; position <= MAX_WHOLE_TICK_STEPS; position += 1) {
    const tick = first + position * step;

    if (tick <= high) {
      ticks.add(tick);
    }
  }

  return [...ticks];
}

/**
 * Picks at most `limit` items, evenly spaced, always including the first and the last. Returns the
 * input itself when it is short enough. `limit` must be at least 2.
 */
export function sampleEvenly<Item>(items: Item[], limit: number): Item[] {
  if (items.length <= limit) {
    return items;
  }

  const lastIndex = items.length - 1;
  const sampled: Item[] = [];

  for (let position = 0; position < limit; position += 1) {
    const item = items[Math.round((position * lastIndex) / (limit - 1))];

    if (item !== undefined) {
      sampled.push(item);
    }
  }

  return sampled;
}
