import { Button } from '@ksojecki/purpose-ui/actions';
import { Badge } from '@ksojecki/purpose-ui/feedback';
import { PageHeader } from '@ksojecki/purpose-ui/layout';

export default function PageHeaderBasic() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        appearance="plain"
        actions={<Button purpose="create">New budget</Button>}
        description="Plan and track monthly spending."
        eyebrow="Finance"
        meta={<Badge purpose="success">On track</Badge>}
        title="Budgets"
      />
      <PageHeader title="Framed header" />
    </div>
  );
}
