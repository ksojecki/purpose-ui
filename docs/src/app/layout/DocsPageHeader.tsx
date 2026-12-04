import { Divider } from '@ksojecki/purpose-ui/layout';
import { Breadcrumbs, type BreadcrumbItem } from '@ksojecki/purpose-ui/navigation';
import { Heading, Paragraph } from '@ksojecki/purpose-ui/typography';
import type { ReactNode } from 'react';
import { CodeBlock } from '../code/CodeBlock';

export interface DocsPageFact {
  label: string;
  value: ReactNode;
}

interface DocsPageHeaderProps {
  title: string;
  /** Trail above the title; the last item is the current page. */
  breadcrumbs?: BreadcrumbItem[];
  description?: string;
  /** Highlighted import line shown as a code block under the description. */
  importSnippet?: { html: string; source: string };
  /** Label and value pairs aligned beside the title on wide screens. */
  facts?: DocsPageFact[];
}

/** Docs page head: breadcrumb, title and lead with the import on the left, facts on the right, one rule below. */
export function DocsPageHeader({
  title,
  breadcrumbs,
  description,
  importSnippet,
  facts = [],
}: DocsPageHeaderProps) {
  const hasFacts = facts.length > 0;
  return (
    <header className="flex flex-col gap-6">
      <div
        className={
          hasFacts ? 'grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12' : 'flex flex-col'
        }
      >
        <div className="flex min-w-0 flex-col gap-3">
          {breadcrumbs === undefined ? null : <Breadcrumbs className="mb-2" items={breadcrumbs} />}
          <Heading className="font-semibold" level={1}>
            {title}
          </Heading>
          {description === undefined ? null : (
            <Paragraph className="max-w-2xl text-lg" tone="muted">
              {description}
            </Paragraph>
          )}
          {importSnippet === undefined ? null : (
            <div className="mt-3 max-w-2xl">
              <CodeBlock html={importSnippet.html} language="tsx" source={importSnippet.source} />
            </div>
          )}
        </div>
        {hasFacts ? (
          <dl className="grid grid-cols-[auto_1fr] content-end gap-x-4 gap-y-2 text-sm">
            {facts.map((fact) => (
              <div className="contents" key={fact.label}>
                <dt className="text-base-content/70">{fact.label}</dt>
                <dd className="min-w-0 font-medium break-words">{fact.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      <Divider className="my-0" />
    </header>
  );
}
