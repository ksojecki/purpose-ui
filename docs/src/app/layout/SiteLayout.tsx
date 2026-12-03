import { Badge } from '@ksojecki/purpose-ui/feedback';
import { PublicLayout } from '@ksojecki/purpose-ui/layout';
import { Link } from '@ksojecki/purpose-ui/navigation';
import { COMPONENTS_PATH } from '../content/manifest';
import { BRAND, PACKAGE_VERSION, REPOSITORY_URL } from '../projectConfig';
import { GENERATOR_PATH, ThemeMenu } from '../theme/ThemeMenu';

const NAVIGATION_ITEMS = [
  { label: 'Get started', to: '/getting-started/' },
  { label: 'Components', to: COMPONENTS_PATH },
  { label: 'GitHub', to: REPOSITORY_URL },
];

/** The purpose-ui public shell, with the docs brand, links and theme switcher. */
export function SiteLayout() {
  return (
    <>
      <Link
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-base-100 focus:p-2"
        to="#content"
      >
        Skip to content
      </Link>
      <PublicLayout
        brandLabel={BRAND}
        brandTo="/"
        end={
          <div className="flex items-center gap-2">
            <Link asButton purpose="create" size="sm" to={GENERATOR_PATH}>
              Build a theme
            </Link>
            {/* The footer also names the version; at 320 px the navbar has no room for it. */}
            <Badge className="hidden sm:inline-flex" size="sm">
              v{PACKAGE_VERSION}
            </Badge>
          </div>
        }
        footerLinks={[{ external: true, label: 'Source on GitHub', to: REPOSITORY_URL }]}
        footerText={`@ksojecki/purpose-ui ${PACKAGE_VERSION}`}
        items={NAVIGATION_ITEMS}
        menuLabel="Menu"
        width="wide"
      >
        <ThemeMenu />
      </PublicLayout>
    </>
  );
}
