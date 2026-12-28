import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { TbExternalLink } from 'react-icons/tb';
import { joinClassNames } from '../internal/classNames';

export interface ExternalLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'target'> {
  children: ReactNode;
  href: string;
  /**
   * Text added to the accessible name after the link text.
   *
   * @default 'opens in a new tab'
   */
  newTabLabel?: string;
}

/**
 * Link to another site. It opens a new tab with `noopener noreferrer`, shows a new-tab icon and adds
 * "opens in a new tab" to its accessible name. It needs no router.
 *
 * @example
 * ```tsx
 * <ExternalLink href="https://example.com/docs">Docs</ExternalLink>
 * ```
 *
 * @intent external link, link to another site, open in new tab
 */
export function ExternalLink({
  children,
  className,
  newTabLabel = 'opens in a new tab',
  ...props
}: ExternalLinkProps) {
  return (
    <a
      {...props}
      className={joinClassNames('link link-primary', className)}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}{' '}
      <TbExternalLink
        aria-hidden="true"
        className="inline-block align-text-bottom rtl:-scale-x-100"
      />
      <span className="sr-only">{newTabLabel}</span>
    </a>
  );
}
