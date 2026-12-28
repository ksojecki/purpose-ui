import { IconProvider } from '@ksojecki/purpose-ui/icons';
import { ReactRouterProvider } from '@ksojecki/purpose-ui/react-router';
import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { docsPages, findPage, pageTitle } from './app/content/manifest';
import { basename, BRAND, PACKAGE_VERSION } from './app/projectConfig';

export { PACKAGE_VERSION };
import { AppRoutes } from './app/routes';

/** Paths to pre-render, without the base path. */
export const paths = docsPages.map((page) => page.path);

/** HTML of the page at `path` (without the base path). */
export function render(path: string): string {
  return renderToString(
    <StrictMode>
      <IconProvider icons={tablerIcons}>
        <ReactRouterProvider>
          <StaticRouter basename={basename} location={`${basename === '/' ? '' : basename}${path}`}>
            <AppRoutes />
          </StaticRouter>
        </ReactRouterProvider>
      </IconProvider>
    </StrictMode>,
  );
}

export function pageHead(path: string): { description: string; title: string } {
  const page = findPage(path);
  if (page === undefined) {
    throw new Error(`No docs page at ${path}`);
  }
  return {
    description: page.description,
    title: pageTitle(page, BRAND),
  };
}
