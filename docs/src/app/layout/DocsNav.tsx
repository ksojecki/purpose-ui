import { Menu, MenuNavLink, MenuTitle } from '@ksojecki/purpose-ui/navigation';
import { GROUPS } from '../content/groups';
import { CHANGELOG_PATH, componentPages, COMPONENTS_PATH, guides } from '../content/manifest';

/** Sidebar: guides by `order`, then one section per component group. */
export function DocsNav() {
  return (
    <nav aria-label="Documentation">
      <Menu className="w-full p-0" size="sm">
        <MenuTitle>Get started</MenuTitle>
        {guides.map((guide) => (
          <MenuNavLink end key={guide.path} to={guide.path}>
            {guide.title}
          </MenuNavLink>
        ))}
        <MenuNavLink end to={CHANGELOG_PATH}>
          Changelog
        </MenuNavLink>
        <MenuTitle>Components</MenuTitle>
        <MenuNavLink end to={COMPONENTS_PATH}>
          All components
        </MenuNavLink>
        {GROUPS.map((group) => {
          const pages = componentPages.filter((page) => page.group === group.id);
          return pages.length === 0
            ? null
            : [
                <MenuTitle key={group.id}>{group.label}</MenuTitle>,
                ...pages.map((page) => (
                  <MenuNavLink end key={page.path} to={page.path}>
                    {page.title}
                  </MenuNavLink>
                )),
              ];
        })}
      </Menu>
    </nav>
  );
}
