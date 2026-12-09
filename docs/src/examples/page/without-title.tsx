import { Page } from '@ksojecki/purpose-ui/layout';
import { Paragraph } from '@ksojecki/purpose-ui/typography';

export default function PageWithoutTitle() {
  return (
    <Page>
      <Page.Content>
        <Paragraph>
          Without a title the frame stays the same: the content keeps the page padding and spacing.
          Add a heading in the content if the page needs one.
        </Paragraph>
      </Page.Content>
    </Page>
  );
}
