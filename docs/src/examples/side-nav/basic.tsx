import { SideNav, SideNavLink, SideNavSection } from '@ksojecki/purpose-ui/navigation';

export default function SideNavBasic() {
  return (
    <div className="w-60">
      <SideNav label="Settings" openLabel="Settings menu">
        <SideNavSection title="Account">
          <SideNavLink end to="/">
            Profile
          </SideNavLink>
          <SideNavLink to="/security/">Security</SideNavLink>
        </SideNavSection>
        <SideNavSection title="Workspace">
          <SideNavLink to="/members/">Members</SideNavLink>
          <SideNavLink to="/billing/">Billing</SideNavLink>
        </SideNavSection>
      </SideNav>
    </div>
  );
}
