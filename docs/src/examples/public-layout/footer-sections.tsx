import { Footer } from '@ksojecki/purpose-ui/layout';

export default function FooterSectionsExample() {
  return (
    <Footer
      actions={[{ label: 'Cookie settings', onClick: () => undefined }]}
      sections={[
        {
          links: [
            { label: 'Accounts', to: '#accounts' },
            { label: 'Budgets', to: '#budgets' },
            { label: 'Reports', to: '#reports' },
          ],
          title: 'Product',
        },
        {
          links: [
            { label: 'Privacy', to: '#privacy' },
            { external: true, label: 'Source', to: 'https://github.com/ksojecki/purpose-ui' },
          ],
          title: 'Project',
        },
      ]}
      text="© 2026 Budget"
    />
  );
}
