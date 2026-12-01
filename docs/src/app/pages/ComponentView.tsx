import { PageHeader } from '@ksojecki/purpose-ui/layout';
import { Link } from '@ksojecki/purpose-ui/navigation';
import { Heading } from '@ksojecki/purpose-ui/typography';
import { GROUPS } from '../content/groups';
import type { ComponentPage, DocsHeading } from '../content/manifest';
import { DocsArticle } from '../layout/DocsArticle';
import { MdxBody } from '../mdx/MdxBody';
import { CHANNEL, REPOSITORY_URL } from '../projectConfig';
import { componentDoc } from '../props/propsData';
import { PropsTable } from '../props/PropsTable';

function propsHeadingId(name: string) {
  return `props-${name.toLowerCase()}`;
}

/** Contents entries for the props part, which is rendered here rather than in the MDX page. */
export function propsHeadings(components: string[]): DocsHeading[] {
  return [
    { depth: 2, id: 'props', text: 'Props' },
    ...(components.length > 1
      ? components.map((name) => ({ depth: 3 as const, id: propsHeadingId(name), text: name }))
      : []),
  ];
}

export function ComponentView({ page }: { page: ComponentPage }) {
  const groupLabel = GROUPS.find((group) => group.id === page.group)?.label;
  const importCode = `import { ${page.components.join(', ')} } from '@ksojecki/purpose-ui/${page.group}';`;
  const sourceUrl = `${REPOSITORY_URL}/blob/${CHANNEL === 'next' ? 'next' : 'main'}/${componentDoc(page.components[0]).file}`;

  return (
    <DocsArticle
      header={
        <PageHeader
          actions={
            <Link asButton purpose="neutral" size="sm" to={sourceUrl}>
              Source
            </Link>
          }
          appearance="plain"
          description={page.description}
          eyebrow={groupLabel}
          meta={<code className="text-sm break-words">{importCode}</code>}
          title={page.title}
        />
      }
      headings={[...page.headings, ...propsHeadings(page.components)]}
    >
      <MdxBody Content={page.Content} />
      <section aria-labelledby="props" className="flex flex-col gap-4">
        <Heading id="props" level={2}>
          Props
        </Heading>
        {page.components.map((name) => (
          <div className="flex flex-col gap-3" key={name}>
            {page.components.length > 1 ? (
              <Heading id={propsHeadingId(name)} level={3}>
                {name}
              </Heading>
            ) : null}
            <PropsTable of={name} />
          </div>
        ))}
      </section>
    </DocsArticle>
  );
}
