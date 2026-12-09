import { Navbar } from '@ksojecki/purpose-ui/layout';

// Each item points to a different route, so only the page being viewed shows as current.
export default function NavbarExample() {
  return (
    <Navbar
      brandLabel="Budget"
      brandTo="/"
      items={[
        { label: 'Public layout', to: '/components/public-layout/' },
        { label: 'Button', to: '/components/button/' },
      ]}
      menuLabel="Menu"
    />
  );
}
