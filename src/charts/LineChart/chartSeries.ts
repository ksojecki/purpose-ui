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
 * Merges all series into one row array sorted by x. Rows with the same x share a row across series;
 * a second point at the same x within one series starts a new row. Non-finite points are skipped.
 * The input is not changed.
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

  for (const entry of entries) {
    let row = rows.at(-1);

    if (row === undefined || row.x !== entry.x || row[entry.key] !== null) {
      row = createRow(entry.x, series.length);
      rows.push(row);
    }

    row[entry.key] = entry.y;
  }

  return rows;
}

/**
 * Picks at most `TABLE_ROW_LIMIT` rows, evenly spaced, always including the first and the last.
 * Returns the input itself when it is short enough.
 */
export function sampleRows(rows: ChartRow[]): ChartRow[] {
  if (rows.length <= TABLE_ROW_LIMIT) {
    return rows;
  }

  const lastIndex = rows.length - 1;
  const sampled: ChartRow[] = [];

  for (let position = 0; position < TABLE_ROW_LIMIT; position += 1) {
    const index = Math.round((position * lastIndex) / (TABLE_ROW_LIMIT - 1));
    const row = rows[index];

    if (row !== undefined) {
      sampled.push(row);
    }
  }

  return sampled;
}
