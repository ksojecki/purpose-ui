import { Button } from '@ksojecki/purpose-ui/actions';
import { Section } from '@ksojecki/purpose-ui/layout';
import { Paragraph } from '@ksojecki/purpose-ui/typography';

export default function SectionBasic() {
  return (
    <div className="flex flex-col gap-4">
      <Section
        actions={<Button purpose="create">Add</Button>}
        description="Everything you buy every week."
        title="Groceries"
      >
        <Paragraph>Section content.</Paragraph>
      </Section>
      <Section appearance="plain" title="Plain section">
        <Paragraph>No frame.</Paragraph>
      </Section>
    </div>
  );
}
