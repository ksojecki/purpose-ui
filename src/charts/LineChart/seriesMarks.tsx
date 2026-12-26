import { DefaultZIndexes, useXAxisScale, useYAxisScale, ZIndexLayer } from 'recharts';
import { chartColour } from '../../internal/chartColour';
import { sampleEvenly, type ChartPoint, type ChartSeries } from './chartSeries';

/**
 * Without colour, a series is known by its place in a group of four and by its group. Lines take the
 * place from the dash and the group from their markers (none, circles, squares). Points take the place
 * from the shape and the group from the fill. That keeps twelve series of a kind apart.
 */
const DASH_PATTERNS = [undefined, '6 3', '2 3', '8 3 2 3'];
const MARKER_SHAPES = ['circle', 'square', 'triangle', 'diamond'] as const;
const LINE_MARKERS = [undefined, 'circle', 'square'] as const;
const POINT_FILLS = ['solid', 'hollow', 'ringed'] as const;
const MARKER_RADIUS = 4;
/** A line shows its group marker on a few points, so that long series stay readable. */
const LINE_MARKER_LIMIT = 8;

type MarkerShape = (typeof MARKER_SHAPES)[number];
type MarkerFill = (typeof POINT_FILLS)[number];

interface MarkerStyle {
  shape: MarkerShape;
  fill: MarkerFill;
}

export function seriesDash(index: number) {
  return DASH_PATTERNS[index % DASH_PATTERNS.length];
}

function seriesGroup(index: number) {
  return Math.floor(index / MARKER_SHAPES.length);
}

function pointStyle(index: number): MarkerStyle {
  return {
    shape: MARKER_SHAPES[index % MARKER_SHAPES.length] ?? 'circle',
    fill: POINT_FILLS[seriesGroup(index) % POINT_FILLS.length] ?? 'solid',
  };
}

function lineMarkerShape(index: number) {
  return LINE_MARKERS[seriesGroup(index) % LINE_MARKERS.length];
}

/** A points series, a line with a group marker, and a line of one point, which has no path. */
export function hasMarkers(series: ChartSeries, index: number) {
  if (series.kind === 'points' || series.points.length === 1) {
    return true;
  }

  return lineMarkerShape(index) !== undefined;
}

function markerStyle(kind: ChartSeries['kind'], index: number): MarkerStyle {
  if (kind === 'points') {
    return pointStyle(index);
  }

  return { shape: lineMarkerShape(index) ?? 'circle', fill: 'solid' };
}

interface MarkerProps extends MarkerStyle {
  x: number;
  y: number;
  colour: string;
}

function MarkerOutline({ x, y, shape, fill, colour }: MarkerProps) {
  const size = MARKER_RADIUS;
  const common = {
    'data-marker': shape,
    'data-marker-fill': fill,
    fill: fill === 'solid' ? colour : 'var(--color-base-100)',
    stroke: fill === 'solid' ? undefined : colour,
    strokeWidth: fill === 'solid' ? undefined : 1.5,
  };

  switch (shape) {
    case 'square':
      return <rect {...common} height={size * 2} width={size * 2} x={x - size} y={y - size} />;
    case 'triangle':
      return <path {...common} d={`M${x} ${y - size}L${x + size} ${y + size}H${x - size}Z`} />;
    case 'diamond':
      return (
        <path
          {...common}
          d={`M${x} ${y - size - 1}L${x + size + 1} ${y}L${x} ${y + size + 1}L${x - size - 1} ${y}Z`}
        />
      );
    default:
      return <circle {...common} cx={x} cy={y} r={size} />;
  }
}

function Marker(props: MarkerProps) {
  if (props.fill !== 'ringed') {
    return <MarkerOutline {...props} />;
  }

  return (
    <g>
      <MarkerOutline {...props} />
      <circle cx={props.x} cy={props.y} fill={props.colour} r={1.5} />
    </g>
  );
}

/** Legend sample repeating the colour, dash and marker used in the plot. */
export function SeriesSwatch({ index, kind }: { index: number; kind: ChartSeries['kind'] }) {
  const colour = chartColour(index);
  const showsMarker = kind === 'points' || lineMarkerShape(index) !== undefined;

  return (
    <svg height="12" width="28">
      {kind === 'line' ? (
        <line
          stroke={colour}
          strokeDasharray={seriesDash(index)}
          strokeWidth="2"
          x1="0"
          x2="28"
          y1="6"
          y2="6"
        />
      ) : null}
      {showsMarker ? <Marker {...markerStyle(kind, index)} colour={colour} x={14} y={6} /> : null}
    </svg>
  );
}

interface SeriesMarkersProps {
  index: number;
  series: ChartSeries;
  xDomain?: [number, number];
  yDomain?: [number, number];
}

function isInside(value: number, domain?: [number, number]) {
  return domain === undefined || (value >= domain[0] && value <= domain[1]);
}

/**
 * Markers of a series. Drawn here rather than as `Line` dots:
 * Recharts clips custom dots to the plot, which would cut a point on the edge of a fixed domain in half.
 */
export function SeriesMarkers({ index, series, xDomain, yDomain }: SeriesMarkersProps) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();

  if (xScale === undefined || yScale === undefined) {
    return null;
  }

  const visible = series.points.filter(
    (point: ChartPoint) => isInside(point.x, xDomain) && isInside(point.y, yDomain),
  );
  const ordered = [...visible];
  ordered.sort((first, second) => first.x - second.x);
  const marked = series.kind === 'points' ? visible : sampleEvenly(ordered, LINE_MARKER_LIMIT);
  const style = markerStyle(series.kind, index);

  return (
    <ZIndexLayer zIndex={DefaultZIndexes.scatter}>
      <g>
        {marked.map((point, position) => {
          const x = xScale(point.x);
          const y = yScale(point.y);

          if (x === undefined || y === undefined) {
            return null;
          }

          return <Marker {...style} colour={chartColour(index)} key={position} x={x} y={y} />;
        })}
      </g>
    </ZIndexLayer>
  );
}
