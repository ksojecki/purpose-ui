import { IconButton } from '@ksojecki/purpose-ui/actions';
import { Badge } from '@ksojecki/purpose-ui/feedback';
import { TbBrandGithub, TbMenu2 } from '@ksojecki/purpose-ui/icons';
import { Navbar } from '@ksojecki/purpose-ui/layout';
import { Link } from '@ksojecki/purpose-ui/navigation';
import { BRAND, PACKAGE_VERSION, REPOSITORY_URL } from '../projectConfig';
import { GENERATOR_PATH, ThemeMenu } from '../theme/ThemeMenu';
import { useDocsDrawer } from './DocsDrawerContext';
import { DocsSearch } from './DocsSearch';

/** Opens the sidebar drawer. Shown only on pages with a sidebar and only below `lg`, where the sidebar is hidden. */
function SidebarButton() {
  const { hasSidebar, open, setOpen } = useDocsDrawer();
  if (!hasSidebar) {
    return null;
  }
  return (
    <IconButton
      aria-expanded={open}
      aria-haspopup="dialog"
      className="lg:hidden"
      icon={<TbMenu2 aria-hidden="true" className="size-5" />}
      label="Browse docs"
      onClick={() => setOpen(true)}
      size="sm"
    />
  );
}

/**
 * Docs header drawn by the library `Navbar`, so a theme applied with "Use on this site" styles it
 * the way the theme builder preview does. The sidebar opens from a button at the start of the bar.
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
          <DocsSearch />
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
            className="ml-1 hidden md:inline-flex"
            emphasis="low"
            size="sm"
            to={GENERATOR_PATH}
          >
            Theme builder
          </Link>
        </>
      }
      start={<SidebarButton />}
      width="wide"
    />
  );
}
