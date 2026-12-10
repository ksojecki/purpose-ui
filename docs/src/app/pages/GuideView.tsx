import type { BreadcrumbItem } from '@ksojecki/purpose-ui/navigation';
import type { GuidePage } from '../content/manifest';
import { DocsArticle } from '../layout/DocsArticle';
import { DocsPageHeader } from '../layout/DocsPageHeader';
import { MdxBody } from '../mdx/MdxBody';

function guideBreadcrumbs(page: GuidePage): BreadcrumbItem[] {
  if (page.section === 'top') {
    const parent: BreadcrumbItem =
      page.path === '/' ? { label: 'Docs' } : { label: 'Docs', to: '/' };
    return [parent, { label: page.title }];
  }
  return [{ label: 'Guides' }, { label: page.title }];
}

/** A guide page. Wide pages are tools, such as the theme generator, and omit the lead description. */
export function GuideView({ page }: { page: GuidePage }) {
  const wide = page.layout === 'wide';
  const breadcrumbs = guideBreadcrumbs(page);
  const header = wide ? (
    <DocsPageHeader breadcrumbs={breadcrumbs} title={page.title} />
  ) : (
    <DocsPageHeader
      breadcrumbs={breadcrumbs}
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
