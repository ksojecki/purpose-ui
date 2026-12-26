import { LineChart } from '@ksojecki/purpose-ui/charts';

const days = [0, 1, 2, 3, 4, 5, 6, 7];

export default function LineChartLogScale() {
  return (
    <LineChart
      label="Cells in a sample by day"
      series={[
        { name: 'Warm', kind: 'line', points: days.map((x) => ({ x, y: 50 * 4 ** x })) },
        { name: 'Cold', kind: 'line', points: days.map((x) => ({ x, y: 50 * 2 ** x })) },
      ]}
      yScale="log"
    />
  );
}
