import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Heading } from '../typography/Heading';
import { joinClassNames } from '../internal/classNames';
import { EYEBROW_INK_TEXT } from '../internal/layoutInk';
import { Paragraph } from '../typography/Paragraph';

export interface PageHeaderProps extends Omit<ComponentPropsWithoutRef<'header'>, 'title'> {
  actions?: ReactNode;
  /** Optional back link shown above the title; on small screens it shares a top row with `actions`. */
  back?: ReactNode;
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

function PageHeaderHeading({
  className,
  description,
  eyebrow,
  title,
}: Pick<PageHeaderProps, 'className' | 'description' | 'eyebrow' | 'title'>) {
  return (
    <div className={joinClassNames('flex min-w-0 flex-1 flex-col gap-2', className)}>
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
  );
}

/**
 * Page title block with an optional back link, eyebrow, description, meta line and actions.
 *
 * @example
 * ```tsx
 * <PageHeader
 *   actions={<IconButton label="New invoice" purpose="create" />}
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
  back,
  className,
  appearance = 'default',
  description,
  eyebrow,
  meta,
  title,
  ...rest
}: PageHeaderProps) {
  const gapClass = appearance === 'plain' ? 'gap-3' : 'gap-4';
  const heading = (
    <PageHeaderHeading
      className={back !== undefined ? 'lg:col-start-1' : undefined}
      description={description}
      eyebrow={eyebrow}
      title={title}
    />
  );

  return (
    <header
      {...rest}
      className={joinClassNames(
        'flex flex-col',
        appearance === 'plain' ? 'gap-3 py-2' : 'paper-panel gap-4 p-6',
        className,
      )}
    >
      {back !== undefined ? (
        <div
          className={joinClassNames(
            'grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start',
            gapClass,
          )}
        >
          <div className="flex items-center justify-between gap-2 lg:contents">
            {back}
            {actions !== undefined ? (
              <div className="flex min-w-0 flex-wrap gap-2 lg:col-start-2 lg:row-start-1 lg:justify-end">
                {actions}
              </div>
            ) : null}
          </div>
          {heading}
        </div>
      ) : (
        <div
          className={joinClassNames(
            'flex flex-col lg:flex-row lg:items-start lg:justify-between',
            gapClass,
          )}
        >
          {heading}
          {actions !== undefined ? (
            <div className="flex min-w-0 flex-wrap gap-2 lg:justify-end">{actions}</div>
          ) : null}
        </div>
      )}

      {meta !== undefined ? (
        <div className="flex flex-wrap gap-3 text-sm text-base-content/70">{meta}</div>
      ) : null}
    </header>
  );
}
