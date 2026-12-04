import { Badge } from '@ksojecki/purpose-ui/feedback';
import { TbBrandGithub } from '@ksojecki/purpose-ui/icons';
import { Navbar } from '@ksojecki/purpose-ui/layout';
import { Link } from '@ksojecki/purpose-ui/navigation';
import { CHANGELOG_PATH, COMPONENTS_PATH } from '../content/manifest';
import { BRAND, PACKAGE_VERSION, REPOSITORY_URL } from '../projectConfig';
import { GENERATOR_PATH, ThemeMenu } from '../theme/ThemeMenu';

const SECTION_LINKS = [
  { label: 'Get started', to: '/getting-started/' },
  { label: 'Components', to: COMPONENTS_PATH },
  { label: 'Theming', to: '/theming/' },
  { label: 'Changelog', to: CHANGELOG_PATH },
];

/**
 * Docs header drawn by the library `Navbar`, so a theme applied with "Use on this site" styles it
 * the way the theme builder preview does. Below `md` the sections move into a menu.
 */
export function DocsHeader() {
  return (
    <Navbar
      brandLabel={BRAND}
      brandLogo={
        <span className="inline-flex items-center gap-2 font-semibold">
          {BRAND}
          <Badge className="hidden sm:inline-flex" size="sm">
            v{PACKAGE_VERSION}
          </Badge>
        </span>
      }
      brandTo="/"
      end={
        <>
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
            className="ml-1"
            emphasis="high"
            purpose="create"
            size="sm"
            to={GENERATOR_PATH}
          >
            Theme builder
          </Link>
        </>
      }
      items={SECTION_LINKS}
      menuLabel="Menu"
      width="wide"
    />
  );
}
