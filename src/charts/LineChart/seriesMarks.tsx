import { DefaultZIndexes, useXAxisScale, useYAxisScale, ZIndexLayer } from 'recharts';
import { chartColour } from '../../internal/chartColour';
import type { ChartPoint, ChartSeries } from './chartSeries';

/** Four dashes and four shapes against six colours keep twelve series apart without colour. */
const DASH_PATTERNS = [undefined, '6 3', '2 3', '8 3 2 3'];
const MARKER_SHAPES = ['circle', 'square', 'triangle', 'diamond'] as const;
const MARKER_RADIUS = 4;

type MarkerShape = (typeof MARKER_SHAPES)[number];

export function seriesDash(index: number) {
  return DASH_PATTERNS[index % DASH_PATTERNS.length];
}

function seriesShape(index: number): MarkerShape {
  return MARKER_SHAPES[index % MARKER_SHAPES.length] ?? 'circle';
}

interface MarkerProps {
  x: number;
  y: number;
  shape: MarkerShape;
  colour: string;
}

function Marker({ x, y, shape, colour }: MarkerProps) {
  const size = MARKER_RADIUS;
  const common = { 'data-marker': shape, fill: colour };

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

/** Legend sample repeating the colour and the dash or shape used in the plot. */
export function SeriesSwatch({ index, kind }: { index: number; kind: ChartSeries['kind'] }) {
  return (
    <svg height="10" width="24">
      {kind === 'line' ? (
        <line
          stroke={chartColour(index)}
          strokeDasharray={seriesDash(index)}
          strokeWidth="2"
          x1="0"
          x2="24"
          y1="5"
          y2="5"
        />
      ) : (
        <Marker colour={chartColour(index)} shape={seriesShape(index)} x={12} y={5} />
      )}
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
 * Markers of a `points` series, or the dot of a one-point line. Drawn here rather than as `Line` dots:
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
  const shape = series.kind === 'points' ? seriesShape(index) : 'circle';

  return (
    <ZIndexLayer zIndex={DefaultZIndexes.scatter}>
      <g>
        {visible.map((point, position) => {
          const x = xScale(point.x);
          const y = yScale(point.y);

          if (x === undefined || y === undefined) {
            return null;
          }

          return <Marker colour={chartColour(index)} key={position} shape={shape} x={x} y={y} />;
        })}
      </g>
    </ZIndexLayer>
  );
}
