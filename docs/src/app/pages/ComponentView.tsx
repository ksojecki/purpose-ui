import importSnippets from 'virtual:import-snippets';
import { Link } from '@ksojecki/purpose-ui/navigation';
import { Heading } from '@ksojecki/purpose-ui/typography';
import { GROUPS } from '../content/groups';
import { COMPONENTS_PATH, type ComponentPage, type DocsHeading } from '../content/manifest';
import { DocsArticle } from '../layout/DocsArticle';
import { DocsPageHeader } from '../layout/DocsPageHeader';
import { MdxBody } from '../mdx/MdxBody';
import { REPOSITORY_URL } from '../projectConfig';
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
  const sourceFile = componentDoc(page.components[0]).file;
  const sourceUrl = `${REPOSITORY_URL}/blob/main/${sourceFile}`;
  const groupPath = `${COMPONENTS_PATH}#${page.group}`;

  return (
    <DocsArticle
      header={
        <DocsPageHeader
          breadcrumbs={[
            { label: 'Components', to: COMPONENTS_PATH },
            { label: groupLabel ?? page.group, to: groupPath },
            { label: page.title },
          ]}
          description={page.description}
          facts={[
            { label: 'Group', value: <Link to={groupPath}>{groupLabel}</Link> },
            { label: 'Exports', value: page.components.join(', ') },
            { label: 'Source', value: <Link to={sourceUrl}>{sourceFile.split('/').pop()}</Link> },
          ]}
          importSnippet={importSnippets[page.id]}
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
          <div className="flex flex-col gap-4" key={name}>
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
