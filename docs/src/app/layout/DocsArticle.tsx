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
    <article className="flex flex-col gap-8">
      {header}
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="flex min-w-0 flex-col gap-6">{children}</div>
        <aside className="hidden xl:block">
          <div className="sticky top-4">
            <TableOfContents headings={headings} />
          </div>
        </aside>
      </div>
    </article>
  );
}
