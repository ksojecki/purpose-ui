import { Delta, Metric, MetricGroup } from '@ksojecki/purpose-ui/data';

export default function DeltaBasic() {
  return (
    <MetricGroup responsive>
      <Metric
        delta={<Delta locale="en-GB" previous={4200} value={4620} />}
        label="Income"
        value="4,620"
      />
      <Metric
        delta={<Delta higherIsBetter={false} locale="en-GB" previous={3100} value={2790} />}
        label="Spending"
        value="2,790"
      />
      <Metric
        delta={<Delta format="absolute" locale="en-GB" previous={12} value={12} />}
        label="Open invoices"
        value="12"
      />
    </MetricGroup>
  );
}
