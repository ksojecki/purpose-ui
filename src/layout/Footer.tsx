import { Button } from '../actions/Button';
import { Link } from '../navigation/Link';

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
  /** Optional line above the links. */
  text?: string;
}

/** Page footer with an optional line of text, links or titled link sections, and action buttons.
 *
 * @intent footer, page footer
 */
export function Footer({ actions = [], links = [], sections = [], text }: FooterProps) {
  const hasSections = sections.length > 0;
  const visibleLinks = hasSections ? [] : links;

  return (
    <footer
      data-print="hide"
      className="footer footer-center border-t border-(--hairline) bg-base-100 p-4 text-base-content"
    >
      <div className="flex flex-col items-center gap-2">
        {text ? <p>{text}</p> : null}

        {hasSections ? (
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            {sections.map((section, index) => (
              <div
                className="flex flex-col items-center gap-2"
                key={`${index}-${section.title ?? ''}`}
              >
                {section.title !== undefined ? (
                  <p className="font-medium">{section.title}</p>
                ) : null}
                <div className="flex flex-wrap justify-center gap-3">
                  {section.links.map((link) => (
                    <FooterLinkItem key={link.to} link={link} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {visibleLinks.length > 0 || actions.length > 0 ? (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
            {visibleLinks.map((link) => (
              <FooterLinkItem key={link.to} link={link} />
            ))}
            {actions.map((action) => (
              <Button key={action.label} onClick={action.onClick} purpose="dismiss" size="sm">
                {action.label}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
    </footer>
  );
}

function FooterLinkItem({ link }: { link: FooterLink }) {
  if (link.external) {
    return (
      <Link rel="noreferrer" target="_blank" to={link.to}>
        {link.label}
      </Link>
    );
  }

  return <Link to={link.to}>{link.label}</Link>;
}
