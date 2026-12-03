import { Card, Carousel } from '@ksojecki/purpose-ui/layout';
import { Paragraph } from '@ksojecki/purpose-ui/typography';

export default function CarouselBasic() {
  return (
    <Carousel label="Release notes">
      <Card>
        <Paragraph>Faster exports.</Paragraph>
      </Card>
      <Card>
        <Paragraph>Keyboard shortcuts for the table.</Paragraph>
      </Card>
      <Card>
        <Paragraph>A dark theme for reports.</Paragraph>
      </Card>
    </Carousel>
  );
}
