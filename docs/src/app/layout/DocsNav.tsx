import { Fragment } from 'react';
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

/** The changelog sits in the guides section right after this guide. */
const CHANGELOG_AFTER_GUIDE = '/getting-started/';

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

/** Sidebar: guides by `order` with the changelog after getting started, one section per component group, then the index. */
export function DocsNav() {
  const { open, setOpen } = useDocsDrawer();
  return (
    <SideNav label="Documentation" onOpenChange={setOpen} open={open}>
      <SideNavSection title="Guides">
        {guides.map((guide) => (
          <Fragment key={guide.path}>
            <SideNavLink end to={guide.path}>
              {guide.title}
            </SideNavLink>
            {guide.path === CHANGELOG_AFTER_GUIDE ? (
              <SideNavLink end to={CHANGELOG_PATH}>
                Changelog
              </SideNavLink>
            ) : null}
          </Fragment>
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
