import { Divider, Section } from '@ksojecki/purpose-ui/layout';
import { Link } from '@ksojecki/purpose-ui/navigation';
import { Paragraph } from '@ksojecki/purpose-ui/typography';
import { Fragment } from 'react';
import { GROUPS } from '../content/groups';
import { DocsPageHeader } from '../layout/DocsPageHeader';
import { componentPages, type ComponentsIndexPage } from '../content/manifest';

export function ComponentsIndexView({ page }: { page: ComponentsIndexPage }) {
  return (
    <div className="flex flex-col gap-6">
      <DocsPageHeader
        breadcrumbs={[{ label: 'Components' }, { label: 'All components' }]}
        description="Every component, grouped by its import subpath. Each page has live examples with their code and the full list of props."
        title={page.title}
      />
      {GROUPS.map((group, index) => (
        <Fragment key={group.id}>
          {index > 0 ? <Divider className="my-0" /> : null}
          <Section
            appearance="plain"
            description={
              <>
                {group.description} <code className="text-sm">@ksojecki/purpose-ui/{group.id}</code>
              </>
            }
            id={group.id}
            title={group.label}
          >
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {componentPages
                .filter((component) => component.group === group.id)
                .map((component) => (
                  <li className="flex flex-col gap-1" key={component.path}>
                    <Link className="font-semibold" to={component.path}>
                      {component.title}
                    </Link>
                    <Paragraph className="text-sm" tone="muted">
                      {component.description}
                    </Paragraph>
                  </li>
                ))}
            </ul>
          </Section>
        </Fragment>
      ))}
    </div>
  );
}
