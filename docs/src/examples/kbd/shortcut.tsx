import { Kbd, Paragraph } from '@ksojecki/purpose-ui/typography';

export default function KbdShortcut() {
  return (
    <Paragraph>
      Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search, or <Kbd title="Escape">Esc</Kbd> to close the
      dialog.
    </Paragraph>
  );
}
