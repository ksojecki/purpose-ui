import { Badge } from '@ksojecki/purpose-ui/feedback';
import { TbBrandGithub, TbMenu2 } from '@ksojecki/purpose-ui/icons';
import { PageContainer } from '@ksojecki/purpose-ui/layout';
import { Dropdown, Link, Menu, MenuNavLink } from '@ksojecki/purpose-ui/navigation';
import { CHANGELOG_PATH, COMPONENTS_PATH } from '../content/manifest';
import { BRAND, PACKAGE_VERSION, REPOSITORY_URL } from '../projectConfig';
import { GENERATOR_PATH, ThemeMenu } from '../theme/ThemeMenu';

const SECTION_LINKS = [
  { label: 'Get started', to: '/getting-started/' },
  { label: 'Components', to: COMPONENTS_PATH },
  { label: 'Theming', to: '/theming/' },
  { label: 'Changelog', to: CHANGELOG_PATH },
];

function SectionLinks() {
  return SECTION_LINKS.map((section) => (
    <MenuNavLink key={section.to} to={section.to}>
      {section.label}
    </MenuNavLink>
  ));
}

/**
 * Docs header in three groups: the brand with its version, the sections of the site, then tools
 * (theme, source) and the one action, the theme builder. Below `md` the sections move into a menu.
 */
export function DocsHeader() {
  return (
    <header className="border-b border-(--hairline) bg-base-100" data-print="hide">
      <PageContainer className="flex h-16 items-center gap-2 px-4 md:px-6" width="wide">
        <Link className="text-lg font-semibold text-base-content no-underline" to="/">
          {BRAND}
        </Link>
        <Badge className="hidden sm:inline-flex" size="sm">
          v{PACKAGE_VERSION}
        </Badge>
        <nav aria-label="Sections" className="ml-4 hidden md:block">
          <Menu horizontal size="sm">
            <SectionLinks />
          </Menu>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ThemeMenu />
          <Link
            aria-label="Source on GitHub"
            asButton
            emphasis="low"
            size="sm"
            square
            to={REPOSITORY_URL}
          >
            <TbBrandGithub aria-hidden="true" className="size-5" />
          </Link>
          <Link
            asButton
            className="ml-2 hidden sm:inline-flex"
            emphasis="high"
            purpose="create"
            size="sm"
            to={GENERATOR_PATH}
          >
            Theme builder
          </Link>
          <div className="md:hidden">
            <Dropdown
              align="end"
              closeOnSelect
              contentClassName="w-56"
              trigger={<TbMenu2 aria-hidden="true" className="size-5" />}
              triggerLabel="Menu"
              triggerSize="sm"
              triggerSquare
              triggerTone="ghost"
            >
              <Menu>
                <SectionLinks />
                <MenuNavLink to={GENERATOR_PATH}>Theme builder</MenuNavLink>
              </Menu>
            </Dropdown>
          </div>
        </div>
      </PageContainer>
    </header>
  );
}
