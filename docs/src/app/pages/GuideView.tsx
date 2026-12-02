import { PageHeader } from '@ksojecki/purpose-ui/layout';
import type { GuidePage } from '../content/manifest';
import { DocsArticle } from '../layout/DocsArticle';
import { MdxBody } from '../mdx/MdxBody';

export function GuideView({ page }: { page: GuidePage }) {
  return (
    <DocsArticle
      header={
        <PageHeader
          appearance="plain"
          description={page.description}
          eyebrow="Guide"
          title={page.title}
        />
      }
      headings={page.headings}
      wide={page.layout === 'wide'}
    >
      <MdxBody Content={page.Content} wide={page.layout === 'wide'} />
    </DocsArticle>
  );
}
