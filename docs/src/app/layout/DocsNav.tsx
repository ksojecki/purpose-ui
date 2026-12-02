import { SideNav, SideNavLink, SideNavSection } from '@ksojecki/purpose-ui/navigation';
import { GROUPS } from '../content/groups';
import { CHANGELOG_PATH, componentPages, COMPONENTS_PATH, guides } from '../content/manifest';

/** Sidebar: guides by `order`, then one section per component group. */
export function DocsNav() {
  return (
    <SideNav label="Documentation" openLabel="Browse docs">
      <SideNavSection title="Get started">
        {guides.map((guide) => (
          <SideNavLink end key={guide.path} to={guide.path}>
            {guide.title}
          </SideNavLink>
        ))}
        <SideNavLink end to={CHANGELOG_PATH}>
          Changelog
        </SideNavLink>
      </SideNavSection>
      <SideNavSection title="Components">
        <SideNavLink end to={COMPONENTS_PATH}>
          All components
        </SideNavLink>
      </SideNavSection>
      {GROUPS.map((group) => {
        const pages = componentPages.filter((page) => page.group === group.id);
        return pages.length === 0 ? null : (
          <SideNavSection key={group.id} title={group.label}>
            {pages.map((page) => (
              <SideNavLink end key={page.path} to={page.path}>
                {page.title}
              </SideNavLink>
            ))}
          </SideNavSection>
        );
      })}
    </SideNav>
  );
}
