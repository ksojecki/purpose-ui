import { PageHeader } from '@ksojecki/purpose-ui/layout';
import type { ChangelogPage } from '../content/manifest';
import { DocsArticle } from '../layout/DocsArticle';
import { MdxBody } from '../mdx/MdxBody';

export function ChangelogView({ page }: { page: ChangelogPage }) {
  return (
    <DocsArticle
      header={
        <PageHeader
          appearance="plain"
          description={page.description}
          eyebrow="Releases"
          title={page.title}
        />
      }
      headings={page.headings}
    >
      <MdxBody Content={page.Content} />
    </DocsArticle>
  );
}
