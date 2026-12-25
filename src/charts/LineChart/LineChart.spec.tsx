import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { LineChart } from './LineChart';
import type { ChartSeries } from './chartSeries';

const WIDTH = 600;
const HEIGHT = 256;

class SizedResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}

  observe(target: Element) {
    const entry = { target, contentRect: new DOMRect(0, 0, WIDTH, HEIGHT) };
    this.callback([entry as ResizeObserverEntry], this as unknown as ResizeObserver);
  }

  unobserve() {}

  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', SizedResizeObserver);
  // Recharts measures the chart box with these two; jsdom has no layout.
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(WIDTH);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(HEIGHT);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function line(name: string, ...values: Array<[number, number]>): ChartSeries {
  return { name, kind: 'line', points: values.map(([x, y]) => ({ x, y })) };
}

function points(name: string, ...values: Array<[number, number]>): ChartSeries {
  return { ...line(name, ...values), kind: 'points' };
}

function paths(container: HTMLElement) {
  return [...container.querySelectorAll('path.recharts-line-curve')];
}

function markers(container: HTMLElement) {
  return [...container.querySelectorAll('.recharts-wrapper [data-marker]')];
}

function xTicks(container: HTMLElement) {
  return [...container.querySelectorAll('.recharts-xAxis-tick-labels text')].map(
    (tick) => tick.textContent,
  );
}

function yTicks(container: HTMLElement) {
  return [...container.querySelectorAll('.recharts-yAxis-tick-labels text')].map(
    (tick) => tick.textContent,
  );
}

describe('LineChart', () => {
  it('names the section and the plot, and draws lines and points', () => {
    const { container } = render(
      <LineChart
        label="Balance"
        series={[points('Measured', [1, 2], [3, 4]), line('Model', [2, 1], [4, 5], [6, 3])]}
      />,
    );

    expect(screen.getByRole('region', { name: 'Balance' })).toBeInTheDocument();
    expect(screen.getByRole('application', { name: 'Balance' })).toBeInTheDocument();
    expect(markers(container)).toHaveLength(2);
    expect(paths(container)).toHaveLength(2);
    expect(paths(container)[0]).toHaveAttribute('stroke', 'none');
    expect(paths(container)[1]?.getAttribute('d')?.match(/M/g)).toHaveLength(1);
  });

  it('shows a marker for a line with one plottable point', () => {
    const { container } = render(
      <LineChart label="One" series={[line('A', [1, 2], [2, Number.NaN])]} />,
    );

    expect(markers(container)).toHaveLength(1);
  });

  it('keeps points on the edge of a fixed domain and leaves out points outside it', () => {
    const { container } = render(
      <LineChart
        label="Clip"
        series={[points('A', [0, 0], [5, 10], [6, 11], [11, 5]), line('B', [0, 1], [10, 20])]}
        xDomain={[0, 10]}
        yDomain={[0, 10]}
      />,
    );

    expect(markers(container)).toHaveLength(2);
    expect(markers(container)[0]?.closest('[clip-path]')).toBeNull();
    expect(paths(container)[1]?.closest('[clip-path]')).toBeTruthy();
    expect(yTicks(container).at(-1)).toBe('10');
  });

  it('renders the axes when every point is outside the fixed domain', () => {
    const { container } = render(
      <LineChart label="Out" series={[points('A', [1, 50])]} yDomain={[0, 10]} />,
    );

    expect(markers(container)).toHaveLength(0);
    expect(yTicks(container).length).toBeGreaterThan(0);
  });

  it('labels a log axis with powers of ten and drops values at or below zero', () => {
    const { container } = render(
      <LineChart label="Log" series={[points('A', [1, 0], [2, 1], [3, 1000])]} yScale="log" />,
    );

    expect(markers(container)).toHaveLength(2);
    expect(yTicks(container)).toEqual(['10⁰', '10¹', '10²', '10³', '10⁴']);
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(3);
  });

  it.each([
    ['no series', []],
    ['no plottable point', [line('A', [1, 0])]],
  ])('says so with %s', (_name, series) => {
    const { container } = render(
      <LineChart emptyLabel="Nothing yet" label="Empty" series={series} yScale="log" />,
    );

    expect(screen.getByRole('heading', { name: 'Empty' })).toBeInTheDocument();
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
    expect(container.querySelector('svg, table')).toBeNull();
  });

  it('has no legend for one series', () => {
    render(<LineChart label="One" series={[line('A', [1, 2], [2, 3])]} />);

    expect(screen.queryByRole('list')).toBeNull();
  });

  it('repeats the colour after six series with a different dash and shape', () => {
    const series = Array.from({ length: 7 }, (_, index) =>
      line('Same name', [1, index], [2, index]),
    );
    const { container } = render(<LineChart label="Seven" series={series} />);
    const [first, , , , , , seventh] = paths(container);

    expect(seventh?.getAttribute('stroke')).toBe(first?.getAttribute('stroke'));
    expect(first).not.toHaveAttribute('stroke-dasharray');
    expect(seventh).toHaveAttribute('stroke-dasharray', '2 3');
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(7);
    expect(
      screen.getByRole('list').querySelectorAll('line')[6]?.getAttribute('stroke-dasharray'),
    ).toBe('2 3');
  });

  it('lists the values in a hidden table', () => {
    render(<LineChart label="Data" series={[line('A', [3, 30], [1, 10]), points('B', [2, 20])]} />);
    const table = screen.getByRole('table', { name: 'Data' });

    expect(table.parentElement).toHaveClass('sr-only');
    expect(
      within(table)
        .getAllByRole('row')
        .map((row) => [...row.children].map((cell) => cell.textContent)),
    ).toEqual([
      ['x', 'A', 'B'],
      ['1', '10', ''],
      ['2', '', '20'],
      ['3', '30', ''],
    ]);
  });

  it('samples a long table and states the counts in the caption', () => {
    const values = Array.from({ length: 5000 }, (_, index): [number, number] => [index, index]);
    render(<LineChart label="Long" series={[line('A', ...values)]} />);
    const table = screen.getByRole('table', { name: 'Long (100/5000)' });

    expect(within(table).getAllByRole('row')).toHaveLength(101);
  });

  it('moves through x in order with the arrow keys and announces the values', async () => {
    render(<LineChart label="Keys" series={[line('A', [1, 10], [3, 30]), points('B', [2, 20])]} />);
    const plot = screen.getByRole('application', { name: 'Keys' });

    act(() => plot.focus());
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1A : 10'));
    fireEvent.keyDown(plot, { key: 'ArrowRight' });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('2B : 20'));
    fireEvent.keyDown(plot, { key: 'ArrowRight' });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('3A : 30'));
    expect(screen.getByRole('status')).not.toHaveTextContent('series');
  });

  it('lists the series in the status text in series order, not by name', async () => {
    const names = Array.from({ length: 11 }, (_, index) => `Series ${index}`);
    const series = names.map((name) => line(name, [1, 1]));
    render(<LineChart label="Order" series={series} />);
    const plot = screen.getByRole('application', { name: 'Order' });

    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: 'ArrowRight' });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Series 10'));
    const text = screen.getByRole('status').textContent ?? '';

    expect(text.indexOf('Series 9')).toBeGreaterThan(-1);
    expect(text.indexOf('Series 9')).toBeLessThan(text.indexOf('Series 10'));
  });

  it('shows whole-year ticks when every x is an integer', () => {
    const { container } = render(
      <LineChart label="Years" series={[line('A', [2025, 1], [2026, 2])]} />,
    );

    expect(xTicks(container)).toEqual(['2025', '2026']);
  });

  it('keeps whole-year ticks inside a fixed fractional x range', () => {
    const { container } = render(
      <LineChart
        label="Years"
        series={[line('A', [2025, 1], [2026, 2])]}
        xDomain={[2024.5, 2026.5]}
      />,
    );

    expect(xTicks(container)).toEqual(['2025', '2026']);
  });

  it('renders the heading and the table on the server', () => {
    const html = renderToString(<LineChart label="Server" series={[line('A', [1, 2])]} />);

    expect(html).toContain('<caption>Server</caption>');
  });
});
