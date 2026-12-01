import { Navigate, Route, Routes } from 'react-router';
import { docsPages, type DocsPage } from './content/manifest';
import { DocsShell } from './layout/DocsShell';
import { SiteLayout } from './layout/SiteLayout';
import { ChangelogView } from './pages/ChangelogView';
import { ComponentsIndexView } from './pages/ComponentsIndexView';
import { ComponentView } from './pages/ComponentView';
import { GuideView } from './pages/GuideView';

function PageView({ page }: { page: DocsPage }) {
  switch (page.kind) {
    case 'guide':
      return <GuideView page={page} />;
    case 'changelog':
      return <ChangelogView page={page} />;
    case 'component':
      return <ComponentView page={page} />;
    case 'components':
      return <ComponentsIndexView page={page} />;
  }
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route element={<DocsShell />}>
          {docsPages.map((page) => (
            <Route element={<PageView page={page} />} key={page.path} path={page.path} />
          ))}
        </Route>
        <Route element={<Navigate replace to="/" />} path="*" />
      </Route>
    </Routes>
  );
}
