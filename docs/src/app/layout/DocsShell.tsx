import { useEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router';
import { findPage, pageTitle } from '../content/manifest';
import { BRAND } from '../projectConfig';
import { DocsNav } from './DocsNav';

function fragmentTarget(hash: string) {
  if (hash === '') {
    return null;
  }
  const id = hash.slice(1);
  try {
    return document.getElementById(decodeURIComponent(id));
  } catch {
    return document.getElementById(id);
  }
}

/** Client navigation keeps the tab title and in-page links working like full page loads. */
function useNavigationEffects() {
  const { hash, pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const page = findPage(pathname);
    if (page !== undefined) {
      document.title = pageTitle(page, BRAND);
    }
    if (navigationType !== 'POP') {
      window.scrollTo(0, 0);
    }
  }, [navigationType, pathname]);

  useEffect(() => {
    const target = fragmentTarget(hash);
    target?.scrollIntoView();
    if (target?.tabIndex === -1) {
      target.focus({ preventScroll: true });
    }
  }, [hash]);
}

/** Sidebar next to the routed page; below `lg` a button above the page opens the same navigation in a drawer. */
export function DocsShell() {
  useNavigationEffects();
  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
      <aside className="lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:self-start lg:overflow-y-auto lg:pb-6">
        <DocsNav />
      </aside>
      <div className="min-w-0" id="content" tabIndex={-1}>
        <Outlet />
      </div>
    </div>
  );
}
