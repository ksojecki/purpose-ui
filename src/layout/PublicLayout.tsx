import type { ReactNode } from 'react';
import { useRouterAdapter } from '../internal/routerAdapter';
import { SkipLink } from '../navigation/SkipLink';
import { Footer, type FooterAction, type FooterLink, type FooterSection } from './Footer';
import { Navbar, type NavbarItem } from './Navbar';
import { PageContainer, type PageContainerWidth } from './PageContainer';

export interface PublicLayoutProps {
  brandLabel: string;
  brandLogo?: ReactNode;
  brandTo: string;
  /** Controls rendered at the right of the navbar, always visible (for example a `LanguageSwitcher`). */
  end?: ReactNode;
  /** Extra megamenu items, such as a language switcher. The page itself comes from `page` or the router outlet, not from children. */
  children?: ReactNode;
  /**
   * Content of the main region. Without it the main region shows the matched child route under
   * `ReactRouterProvider`, and stays empty without the provider.
   */
  page?: ReactNode;
  /**
   * Hides the footer and fits the page to the viewport, for full-screen views such as a map.
   * @default false
   */
  fullScreen?: boolean;
  footerActions?: FooterAction[];
  footerLinks?: FooterLink[];
  footerSections?: FooterSection[];
  footerText?: string;
  items?: NavbarItem[];
  /** @default 'px-4 py-6' */
  mainClassName?: string;
  /** Width of the navbar content when it should differ from the page `width`. */
  navbarWidth?: PageContainerWidth;
  /** Accessible name of the burger button. Without it the nav renders inline and no burger is shown. */
  menuLabel?: string;
  /** @default 'standard' */
  width?: PageContainerWidth;
}

/** Application shell for projects without authentication: navbar, page or routed content, footer.
 *
 * @intent public layout, landing page layout
 */
export function PublicLayout({
  brandLabel,
  brandLogo,
  brandTo,
  end,
  children,
  fullScreen = false,
  footerActions,
  footerLinks,
  footerSections,
  footerText,
  items,
  mainClassName = 'px-4 py-6',
  menuLabel,
  navbarWidth,
  page,
  width = 'standard',
}: PublicLayoutProps) {
  const { Outlet } = useRouterAdapter();
  const content = page === undefined ? <Outlet /> : page;

  return (
    <div className={`flex flex-col bg-base-100 ${fullScreen ? 'h-dvh' : 'min-h-screen'}`}>
      <SkipLink />
      <Navbar
        brandLabel={brandLabel}
        brandLogo={brandLogo}
        brandTo={brandTo}
        end={end}
        items={items}
        menuLabel={menuLabel}
        width={navbarWidth ?? width}
      >
        {children}
      </Navbar>
      {fullScreen ? (
        <main className="min-h-0 flex-1 focus:outline-none" id="main" tabIndex={-1}>
          {content}
        </main>
      ) : (
        <main className={`flex-1 focus:outline-none ${mainClassName}`} id="main" tabIndex={-1}>
          <PageContainer width={width}>{content}</PageContainer>
        </main>
      )}
      {fullScreen ? null : (
        <Footer
          actions={footerActions}
          links={footerLinks}
          sections={footerSections}
          text={footerText}
          width={width}
        />
      )}
    </div>
  );
}
