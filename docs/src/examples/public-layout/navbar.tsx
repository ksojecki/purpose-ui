import { Navbar } from '@ksojecki/purpose-ui/layout';

export default function NavbarExample() {
  return (
    <Navbar
      brandLabel="Budget"
      brandTo="#"
      items={[
        { label: 'Accounts', to: '#accounts' },
        { label: 'Reports', to: '#reports' },
      ]}
      menuLabel="Menu"
    />
  );
}
