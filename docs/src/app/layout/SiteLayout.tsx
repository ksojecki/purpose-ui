import { Footer, PageContainer } from '@ksojecki/purpose-ui/layout';
import { Link } from '@ksojecki/purpose-ui/navigation';
import { Outlet } from 'react-router';
import { PACKAGE_VERSION, REPOSITORY_URL } from '../projectConfig';
import { DocsDrawerProvider } from './DocsDrawerContext';
import { DocsHeader } from './DocsHeader';

/** The docs shell: skip link, header, routed page and footer. */
export function SiteLayout() {
  return (
    <DocsDrawerProvider>
      <div className="flex min-h-screen flex-col bg-base-100 print:min-h-0">
        <Link
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-base-100 focus:p-2"
          data-print="hide"
          to="#content"
        >
          Skip to content
        </Link>
        <DocsHeader />
        <main className="flex-1 px-4 py-6 print:p-0">
          <PageContainer width="wide">
            <Outlet />
          </PageContainer>
        </main>
        <Footer
          links={[{ external: true, label: 'Source on GitHub', to: REPOSITORY_URL }]}
          text={`@ksojecki/purpose-ui ${PACKAGE_VERSION}`}
          width="wide"
        />
      </div>
    </DocsDrawerProvider>
  );
}
