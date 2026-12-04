import { Table } from '@ksojecki/purpose-ui/data';
import { Badge } from '@ksojecki/purpose-ui/feedback';
import { Paragraph } from '@ksojecki/purpose-ui/typography';
import { componentDoc } from './propsData';

/** Props of one exported component, read from the published declarations. */
export function PropsTable({ of }: { of: string }) {
  const doc = componentDoc(of);
  return (
    <div className="flex flex-col gap-4">
      {doc.props.length === 0 ? (
        <Paragraph tone="muted">{of} has no props of its own.</Paragraph>
      ) : (
        <Table className="[&_tr>:first-child]:pl-0" label={`${of} props`} tableSize="sm">
          <thead>
            <tr>
              <th scope="col">Prop</th>
              <th scope="col">Type</th>
              <th scope="col">Default</th>
              <th scope="col">Description</th>
            </tr>
          </thead>
          <tbody>
            {doc.props.map((prop) => (
              <tr key={prop.name}>
                <td className="align-top">
                  <span className="flex flex-wrap items-center gap-2">
                    <code>{prop.name}</code>
                    {prop.required ? (
                      <Badge purpose="warning" size="sm">
                        required
                      </Badge>
                    ) : null}
                    {prop.deprecated === undefined ? null : (
                      <Badge purpose="neutral" size="sm">
                        deprecated
                      </Badge>
                    )}
                  </span>
                </td>
                <td className="align-top">
                  <code className="break-words whitespace-pre-wrap">{prop.type}</code>
                </td>
                <td className="align-top">
                  {prop.default === undefined ? '–' : <code>{prop.default}</code>}
                </td>
                <td className="align-top">
                  {prop.description}
                  {prop.deprecated ? (
                    <span className="block text-sm">Deprecated: {prop.deprecated}</span>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      {doc.element === undefined ? null : (
        <Paragraph tone="muted">
          Also accepts the attributes of <code>{`<${doc.element}>`}</code>
          {doc.excludedAttributes.length > 0 ? (
            <>
              {' '}
              except <code>{doc.excludedAttributes.join(', ')}</code>
            </>
          ) : null}
          {doc.omitted.length > 0 ? (
            <>
              , except the props removed by <code>{doc.omitted.join(', ')}</code>
            </>
          ) : null}
          .
        </Paragraph>
      )}
      {doc.element === undefined && doc.omitted.length > 0 ? (
        <Paragraph tone="muted">
          Inherits props from <code>{doc.omitted.join(', ')}</code>.
        </Paragraph>
      ) : null}
    </div>
  );
}
