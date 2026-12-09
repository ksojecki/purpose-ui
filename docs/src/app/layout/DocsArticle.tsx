import type { ReactNode } from 'react';
import type { DocsHeading } from '../content/manifest';
import { TableOfContents } from './TableOfContents';

interface DocsArticleProps {
  children: ReactNode;
  header: ReactNode;
  headings: DocsHeading[];
  /** Skips the contents list so the body takes the full width. */
  wide?: boolean;
}

/*
 * Vertical rhythm of a docs page, from loose to tight:
 * gap-10 between header and body, gap-8 between body blocks (text, example, props),
 * gap-4 inside a block (heading to content, preview to code).
 */

/** Page header, body and, on wide screens, the contents list beside the body. */
export function DocsArticle({ children, header, headings, wide = false }: DocsArticleProps) {
  if (wide) {
    // Tools start right under their title; prose pages keep the larger gap.
    return (
      <article className="flex flex-col gap-4">
        {header}
        <div className="flex min-w-0 flex-col gap-6">{children}</div>
      </article>
    );
  }
  return (
    <article className="flex flex-col gap-10 print:gap-4">
      {header}
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_12rem] print:block">
        <div className="flex min-w-0 flex-col gap-8 print:gap-5">{children}</div>
        <aside className="hidden xl:block" data-print="hide">
          <div className="sticky top-4">
            <TableOfContents headings={headings} />
          </div>
        </aside>
      </div>
    </article>
  );
}
