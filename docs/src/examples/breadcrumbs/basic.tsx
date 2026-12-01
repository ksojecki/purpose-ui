import { Breadcrumbs } from '@ksojecki/purpose-ui/navigation';

export default function BreadcrumbsBasic() {
  return (
    <Breadcrumbs
      items={[
        { label: 'Home', to: '/' },
        { label: 'Categories', to: '/categories' },
        { label: 'Food' },
      ]}
    />
  );
}
