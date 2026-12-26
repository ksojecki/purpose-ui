import { LineChart } from '@ksojecki/purpose-ui/charts';

const months = [1, 2, 3, 4, 5, 6];
const planned = [20, 24, 28, 32, 36, 40];
const measured = [18, 25, 27, 35, 34, 43];

export default function LineChartLinesAndPoints() {
  return (
    <LineChart
      label="Parcels per day by month"
      series={[
        {
          name: 'Plan',
          kind: 'line',
          points: months.map((x, index) => ({ x, y: planned[index] })),
        },
        {
          name: 'Measured',
          kind: 'points',
          points: months.map((x, index) => ({ x, y: measured[index] })),
        },
      ]}
      xTicks={months}
    />
  );
}
