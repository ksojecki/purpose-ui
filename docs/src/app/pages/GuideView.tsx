import type { GuidePage } from '../content/manifest';
import { DocsArticle } from '../layout/DocsArticle';
import { DocsPageHeader } from '../layout/DocsPageHeader';
import { MdxBody } from '../mdx/MdxBody';

/** A guide page. Wide pages are tools, such as the theme generator, and show only their title above it. */
export function GuideView({ page }: { page: GuidePage }) {
  const wide = page.layout === 'wide';
  const header = wide ? (
    <DocsPageHeader title={page.title} />
  ) : (
    <DocsPageHeader
      breadcrumbs={[{ label: 'Guide' }, { label: page.title }]}
      description={page.description}
      headline={page.headline}
      title={page.title}
    />
  );
  return (
    <DocsArticle header={header} headings={page.headings} wide={wide}>
      <MdxBody Content={page.Content} wide={wide} />
    </DocsArticle>
  );
}
