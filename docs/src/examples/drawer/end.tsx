import { useState } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { Drawer } from '@ksojecki/purpose-ui/overlays';
import { Paragraph } from '@ksojecki/purpose-ui/typography';

export default function DrawerEnd() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} purpose="neutral">
        Open filters
      </Button>
      <Drawer onOpenChange={setOpen} open={open} side="end" title="Filters">
        <Paragraph>The panel slides in from the end edge.</Paragraph>
      </Drawer>
    </>
  );
}
