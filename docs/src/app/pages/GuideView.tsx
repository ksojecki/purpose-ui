import { PageHeader } from '@ksojecki/purpose-ui/layout';
import type { GuidePage } from '../content/manifest';
import { DocsArticle } from '../layout/DocsArticle';
import { MdxBody } from '../mdx/MdxBody';

/** A guide page. Wide pages are tools, such as the theme generator, and show only their title above it. */
export function GuideView({ page }: { page: GuidePage }) {
  const wide = page.layout === 'wide';
  const header = wide ? (
    <PageHeader appearance="plain" title={page.title} />
  ) : (
    <PageHeader
      appearance="plain"
      description={page.description}
      eyebrow="Guide"
      title={page.title}
    />
  );
  return (
    <DocsArticle header={header} headings={page.headings} wide={wide}>
      <MdxBody Content={page.Content} wide={wide} />
    </DocsArticle>
  );
}
