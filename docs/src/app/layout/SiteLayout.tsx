import { Badge } from '@ksojecki/purpose-ui/feedback';
import { PublicLayout } from '@ksojecki/purpose-ui/layout';
import { Link } from '@ksojecki/purpose-ui/navigation';
import { COMPONENTS_PATH } from '../content/manifest';
import { NextVersionLink, PreviewNotice } from '../channel/ChannelLinks';
import {
  BRAND,
  CHANNEL,
  NEXT_BASE,
  PACKAGE_VERSION,
  REPOSITORY_URL,
  STABLE_URL,
} from '../projectConfig';
import { ThemeMenu } from '../theme/ThemeMenu';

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
      {CHANNEL === 'next' && <PreviewNotice stableUrl={STABLE_URL} version={PACKAGE_VERSION} />}
      <PublicLayout
        brandLabel={BRAND}
        brandTo="/"
        end={
          <>
            <Badge size="sm">v{PACKAGE_VERSION}</Badge>
            {CHANNEL === 'stable' && (
              <NextVersionLink currentVersion={PACKAGE_VERSION} nextBase={NEXT_BASE} />
            )}
          </>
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
