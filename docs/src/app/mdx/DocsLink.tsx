import { Link } from '@ksojecki/purpose-ui/navigation';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router';

/** Router path for an MDX link: external and hash links stay as written, relative links resolve against the page. */
export function resolveDocsHref(href: string, pathname: string) {
  if (/^[a-z]+:/i.test(href) || href.startsWith('#') || href.startsWith('/')) {
    return href;
  }
  const url = new URL(href, `https://docs.invalid${pathname}`);
  return `${url.pathname}${url.hash}`;
}

export function DocsLink({ children, href = '' }: { children?: ReactNode; href?: string }) {
  const { pathname } = useLocation();
  return <Link to={resolveDocsHref(href, pathname)}>{children}</Link>;
}
