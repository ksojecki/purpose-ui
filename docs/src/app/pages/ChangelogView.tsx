import type { ChangelogPage } from '../content/manifest';
import { DocsArticle } from '../layout/DocsArticle';
import { DocsPageHeader } from '../layout/DocsPageHeader';
import { MdxBody } from '../mdx/MdxBody';

export function ChangelogView({ page }: { page: ChangelogPage }) {
  return (
    <DocsArticle
      header={
        <DocsPageHeader
          breadcrumbs={[{ label: 'Docs', to: '/' }, { label: page.title }]}
          title={page.title}
        />
      }
      headings={page.headings}
    >
      <MdxBody Content={page.Content} />
    </DocsArticle>
  );
}
