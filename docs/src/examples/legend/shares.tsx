import { Legend } from '@ksojecki/purpose-ui/data';

const percent = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 });

export default function LegendShares() {
  return (
    <Legend
      className="max-w-sm"
      formatShare={(share) => `${percent.format(share)}%`}
      items={[
        { label: 'Groceries', color: 'var(--color-primary)', value: '1 240 zł', share: 48 },
        { label: 'Transport', color: 'var(--color-secondary)', value: '760 zł', share: 29.5 },
        { label: 'Eating out', color: 'var(--color-accent)', value: '410 zł', share: 16 },
        { label: 'Other', value: '170 zł', share: 6.5 },
      ]}
      label="Spending by category"
    />
  );
}
