import { LineChart } from '@ksojecki/purpose-ui/charts';

export default function LineChartEmpty() {
  return <LineChart emptyLabel="No readings yet" label="Temperature" series={[]} />;
}
