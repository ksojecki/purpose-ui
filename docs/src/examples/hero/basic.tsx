import { Button } from '@ksojecki/purpose-ui/actions';
import { Hero } from '@ksojecki/purpose-ui/layout';
import { Paragraph } from '@ksojecki/purpose-ui/typography';

export default function HeroBasic() {
  return (
    <div className="flex flex-col gap-6">
      <Hero title="Plan your week">
        <Paragraph tone="muted">Keep tasks, meals and trips in one place.</Paragraph>
        <div>
          <Button purpose="create">Get started</Button>
        </div>
      </Hero>
      <Hero
        appearance="filled"
        media={<div aria-hidden="true" className="h-32 w-full rounded-box bg-base-300" />}
        title="Filled with media"
      >
        <Paragraph>Use the filled hero when it must stand apart from the page.</Paragraph>
      </Hero>
    </div>
  );
}
