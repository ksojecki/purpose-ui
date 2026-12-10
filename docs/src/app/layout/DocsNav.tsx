import {
  SideNav,
  SideNavGroup,
  SideNavLink,
  SideNavSection,
} from '@ksojecki/purpose-ui/navigation';
import { GROUPS, SUBGROUPS, type GroupId } from '../content/groups';
import {
  CHANGELOG_PATH,
  componentPages,
  COMPONENTS_PATH,
  guides,
  type ComponentPage,
} from '../content/manifest';
import { useDocsDrawer } from './DocsDrawerContext';

function PageLink({ page }: { page: ComponentPage }) {
  return (
    <SideNavLink end to={page.path}>
      {page.title}
    </SideNavLink>
  );
}

/** Pages without a subgroup come first as plain links, then one labelled group per subgroup. */
function GroupLinks({ groupId, pages }: { groupId: GroupId; pages: ComponentPage[] }) {
  const subgroups = SUBGROUPS[groupId] ?? [];
  const ungrouped = pages.filter((page) => page.subgroup === undefined);
  return (
    <>
      {ungrouped.map((page) => (
        <PageLink key={page.path} page={page} />
      ))}
      {subgroups.map((subgroup) => (
        <SideNavGroup key={subgroup} title={subgroup}>
          {pages
            .filter((page) => page.subgroup === subgroup)
            .map((page) => (
              <PageLink key={page.path} page={page} />
            ))}
        </SideNavGroup>
      ))}
    </>
  );
}

/** Sidebar: unheaded top links with the changelog, Guides, one section per component group, then the index. */
export function DocsNav() {
  const { open, setOpen } = useDocsDrawer();
  const topGuides = guides.filter((guide) => guide.section === 'top');
  const guideLinks = guides.filter((guide) => guide.section === 'guides');
  return (
    <SideNav label="Documentation" onOpenChange={setOpen} open={open}>
      <SideNavSection>
        {topGuides.map((guide) => (
          <SideNavLink end key={guide.path} to={guide.path}>
            {guide.title}
          </SideNavLink>
        ))}
        <SideNavLink end to={CHANGELOG_PATH}>
          Changelog
        </SideNavLink>
      </SideNavSection>
      <SideNavSection title="Guides">
        {guideLinks.map((guide) => (
          <SideNavLink end key={guide.path} to={guide.path}>
            {guide.title}
          </SideNavLink>
        ))}
      </SideNavSection>
      {GROUPS.map((group) => {
        const pages = componentPages.filter((page) => page.group === group.id);
        if (pages.length === 0) {
          return null;
        }
        return (
          <SideNavSection key={group.id} title={group.label}>
            <GroupLinks groupId={group.id} pages={pages} />
          </SideNavSection>
        );
      })}
      <SideNavSection title="More">
        <SideNavLink end to={COMPONENTS_PATH}>
          All components
        </SideNavLink>
      </SideNavSection>
    </SideNav>
  );
}
