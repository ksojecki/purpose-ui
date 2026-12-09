import { Divider, ScreenOnly } from '@ksojecki/purpose-ui/layout';
import { Breadcrumbs, Link, type BreadcrumbItem } from '@ksojecki/purpose-ui/navigation';
import { Heading, Paragraph } from '@ksojecki/purpose-ui/typography';
import { CodeBlock } from '../code/CodeBlock';

interface DocsPageHeaderProps {
  title: string;
  /** Replaces the title as the h1 of the page; the title still names the page in the navigation. */
  headline?: string;
  /** Trail above the title; the last item is the current page. */
  breadcrumbs?: BreadcrumbItem[];
  description?: string;
  /** Highlighted import line shown as a code block under the description. */
  importSnippet?: { html: string; source: string };
  /** Link to the component's source file, shown under the import. */
  sourceUrl?: string;
}

/**
 * Docs page head: breadcrumb, title and lead with the import and a source link, then one rule.
 * A `headline` takes the h1 and drops the rule, so the page leads straight into its body.
 */
export function DocsPageHeader({
  title,
  headline,
  breadcrumbs,
  description,
  importSnippet,
  sourceUrl,
}: DocsPageHeaderProps) {
  return (
    <header className="flex flex-col gap-8 print:gap-3">
      <div className="flex min-w-0 flex-col gap-4 print:gap-2">
        {breadcrumbs === undefined ? null : (
          <ScreenOnly>
            <Breadcrumbs items={breadcrumbs} />
          </ScreenOnly>
        )}
        <Heading className="font-semibold" level={1}>
          {headline ?? title}
        </Heading>
        {description === undefined ? null : (
          <Paragraph className="max-w-2xl text-lg print:max-w-none print:text-base" tone="muted">
            {description}
          </Paragraph>
        )}
        {importSnippet === undefined ? null : (
          <div className="max-w-2xl print:max-w-none">
            <CodeBlock html={importSnippet.html} language="tsx" source={importSnippet.source} />
          </div>
        )}
        {sourceUrl === undefined ? null : (
          <ScreenOnly>
            <Link className="text-sm" to={sourceUrl}>
              View source on GitHub
            </Link>
          </ScreenOnly>
        )}
      </div>
      {headline === undefined ? <Divider className="my-0" /> : null}
    </header>
  );
}
