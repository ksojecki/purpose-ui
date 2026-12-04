import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Heading } from '../typography/Heading';
import { joinClassNames } from '../internal/classNames';
import { EYEBROW_INK_TEXT } from '../internal/layoutInk';
import { Paragraph } from '../typography/Paragraph';

export interface PageHeaderProps extends Omit<ComponentPropsWithoutRef<'header'>, 'title'> {
  actions?: ReactNode;
  className?: string;
  /**
   * Use a compact, unboxed presentation when the header sits directly on the page.
   *
   * @default 'default'
   */
  appearance?: 'default' | 'plain';
  description?: ReactNode;
  eyebrow?: ReactNode;
  meta?: ReactNode;
  title: ReactNode;
}

/**
 * Page title block with an optional eyebrow, description, meta line and actions.
 *
 * @example
 * ```tsx
 * <PageHeader
 *   actions={<NewButton label="New invoice" />}
 *   description="All invoices issued this year."
 *   eyebrow="Billing"
 *   title="Invoices"
 * />
 * ```
 *
 * @intent page header, title and actions
 */
export function PageHeader({
  actions,
  className,
  appearance = 'default',
  description,
  eyebrow,
  meta,
  title,
  ...rest
}: PageHeaderProps) {
  return (
    <header
      {...rest}
      className={joinClassNames(
        'flex flex-col',
        appearance === 'plain'
          ? 'gap-3 py-2'
          : 'gap-4 rounded-box border border-(--hairline) bg-base-100 p-6 shadow-(--elevation-1)',
        className,
      )}
    >
      <div
        className={joinClassNames(
          'flex flex-col lg:flex-row lg:items-start lg:justify-between',
          appearance === 'plain' ? 'gap-3' : 'gap-4',
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {eyebrow !== undefined ? (
            <div
              className={joinClassNames(
                'text-sm font-medium uppercase tracking-[0.16em]',
                EYEBROW_INK_TEXT,
              )}
            >
              {eyebrow}
            </div>
          ) : null}
          <Heading className="font-semibold" level={1}>
            {title}
          </Heading>
          {description !== undefined ? <Paragraph tone="muted">{description}</Paragraph> : null}
        </div>

        {actions !== undefined ? (
          <div className="flex min-w-0 flex-wrap gap-2 lg:justify-end">{actions}</div>
        ) : null}
      </div>

      {meta !== undefined ? (
        <div className="flex flex-wrap gap-3 text-sm text-base-content/70">{meta}</div>
      ) : null}
    </header>
  );
}
