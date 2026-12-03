import { useState } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { Drawer } from '@ksojecki/purpose-ui/overlays';
import { Paragraph } from '@ksojecki/purpose-ui/typography';

export default function DrawerBasic() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} purpose="neutral">
        Open menu
      </Button>
      <Drawer onOpenChange={setOpen} open={open} title="Menu">
        <Paragraph>Escape, the close button and a click on the backdrop close it.</Paragraph>
      </Drawer>
    </>
  );
}
