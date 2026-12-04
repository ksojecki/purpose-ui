import {
  SideNav,
  SideNavGroup,
  SideNavLink,
  SideNavSection,
} from '@ksojecki/purpose-ui/navigation';

export default function SideNavBasic() {
  return (
    <div className="w-60">
      <SideNav label="Settings" openLabel="Settings menu">
        <SideNavSection title="Account">
          <SideNavLink end to=".">
            Profile
          </SideNavLink>
          <SideNavLink to="security">Security</SideNavLink>
        </SideNavSection>
        <SideNavSection title="Workspace">
          <SideNavGroup title="People">
            <SideNavLink to="members">Members</SideNavLink>
            <SideNavLink to="roles">Roles</SideNavLink>
          </SideNavGroup>
          <SideNavGroup title="Payments">
            <SideNavLink to="billing">Billing</SideNavLink>
            <SideNavLink to="invoices">Invoices</SideNavLink>
          </SideNavGroup>
        </SideNavSection>
      </SideNav>
    </div>
  );
}
