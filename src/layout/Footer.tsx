import { useRouterAdapter } from '../internal/routerAdapter';
import { PageContainer, type PageContainerWidth } from './PageContainer';

export interface FooterLink {
  external?: boolean;
  label: string;
  to: string;
}

export interface FooterAction {
  label: string;
  onClick: () => void;
}

export interface FooterSection {
  links: FooterLink[];
  title?: string;
}

export interface FooterProps {
  /**
   * Buttons shown after the links, for in-page actions such as reopening a settings dialog.
   * @default []
   */
  actions?: FooterAction[];
  /** @default [] */
  links?: FooterLink[];
  /** @default [] */
  sections?: FooterSection[];
  /** Optional text shown at the start of the footer bar, or in the bottom bar when `sections` is set. */
  text?: string;
  /**
   * Content width, matching `Navbar` and `PageContainer`.
   * @default 'standard'
   */
  width?: PageContainerWidth;
}

const FOOTER_LINK_CLASS =
  'rounded-xs text-sm text-(--ink-muted) transition-colors hover:text-base-content hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const FOOTER_ACTION_CLASS = `${FOOTER_LINK_CLASS} cursor-pointer bg-transparent p-0 font-normal`;

const BAR_CLASS =
  'flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between';

/** Page footer aligned to `PageContainer` with quiet text, links or titled link columns, and action buttons.
 *
 * @intent footer, page footer
 */
export function Footer({
  actions = [],
  links = [],
  sections = [],
  text,
  width = 'standard',
}: FooterProps) {
  const hasSections = sections.length > 0;
  const visibleLinks = hasSections ? [] : links;

  return (
    <footer
      className="border-t border-(--hairline) bg-base-100 px-4 py-5 text-sm text-(--ink-muted) md:px-6"
      data-print="hide"
    >
      <PageContainer width={width}>
        {hasSections ? <FooterSections sections={sections} /> : null}
        <FooterBar actions={actions} bordered={hasSections} links={visibleLinks} text={text} />
      </PageContainer>
    </footer>
  );
}

function FooterSections({ sections }: { sections: FooterSection[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
      {sections.map((section, index) => (
        <div className="flex flex-col gap-2.5" key={`${index}-${section.title ?? ''}`}>
          {section.title !== undefined ? (
            <p className="text-xs font-semibold tracking-wider text-(--ink-muted) uppercase">
              {section.title}
            </p>
          ) : null}
          <ul className="flex flex-col gap-2" role="list">
            {section.links.map((link) => (
              <li key={link.to}>
                <FooterLinkItem link={link} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

interface FooterBarProps {
  actions: FooterAction[];
  bordered: boolean;
  links: FooterLink[];
  text?: string;
}

function FooterBar({ actions, bordered, links, text }: FooterBarProps) {
  const hasItems = links.length > 0 || actions.length > 0;
  if (!text && !hasItems) {
    return null;
  }

  const className = bordered ? `${BAR_CLASS} mt-6 border-t border-(--hairline) pt-4` : BAR_CLASS;

  return (
    <div className={className}>
      {text ? <p>{text}</p> : null}
      {hasItems ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {links.map((link) => (
            <FooterLinkItem key={link.to} link={link} />
          ))}
          {actions.map((action) => (
            <button
              className={FOOTER_ACTION_CLASS}
              key={action.label}
              onClick={action.onClick}
              type="button"
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function FooterLinkItem({ link }: { link: FooterLink }) {
  const { Link } = useRouterAdapter();

  if (link.external) {
    return (
      <Link className={FOOTER_LINK_CLASS} rel="noreferrer" target="_blank" to={link.to}>
        {link.label}
      </Link>
    );
  }

  return (
    <Link className={FOOTER_LINK_CLASS} to={link.to}>
      {link.label}
    </Link>
  );
}
