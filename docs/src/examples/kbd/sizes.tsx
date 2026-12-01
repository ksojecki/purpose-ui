import { Kbd } from '@ksojecki/purpose-ui/typography';

export default function KbdSizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Kbd size="xs">Tab</Kbd>
      <Kbd>Tab</Kbd>
      <Kbd size="md">Tab</Kbd>
      <Kbd size="lg">Tab</Kbd>
    </div>
  );
}
