import { Footer } from '@ksojecki/purpose-ui/layout';

export default function FooterExample() {
  return (
    <Footer
      actions={[{ label: 'Cookie settings', onClick: () => undefined }]}
      links={[
        { label: 'Privacy', to: '#privacy' },
        { external: true, label: 'Source', to: 'https://github.com/ksojecki/purpose-ui' },
      ]}
      text="© 2026 Budget"
    />
  );
}
