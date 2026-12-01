import { Breadcrumbs } from '@ksojecki/purpose-ui/navigation';

export default function BreadcrumbsTranslated() {
  return (
    <Breadcrumbs
      items={[
        { label: 'Start', to: '/' },
        { label: 'Konta', to: '/accounts' },
        { label: 'Rachunek oszczędnościowy', to: '/accounts/savings' },
        { label: 'Historia' },
      ]}
      label="Ścieżka"
    />
  );
}
