import { Legend } from '@ksojecki/purpose-ui/data';

const line = (color: string) => (
  <i className="block w-7 border-t-4" style={{ borderColor: color }} />
);

export default function LegendSwatches() {
  return (
    <Legend
      className="max-w-56 gap-1.5 text-sm"
      items={[
        { label: 'Tram', swatch: line('var(--color-error)') },
        { label: 'Bus', swatch: line('var(--color-info)') },
        { label: 'Walk', swatch: line('var(--color-base-content)') },
        { label: 'Stop', color: 'var(--color-base-content)' },
      ]}
      label="Map legend"
    />
  );
}
