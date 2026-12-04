import { useState } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { ConfirmDialog } from '@ksojecki/purpose-ui/overlays';

function removeAccount() {
  return new Promise<void>((resolve) => setTimeout(resolve, 1000));
}

export default function ConfirmDialogBasic() {
  const [open, setOpen] = useState(false);

  async function confirm() {
    await removeAccount();
    setOpen(false);
  }

  return (
    <>
      <Button purpose="delete" onClick={() => setOpen(true)}>
        Delete account
      </Button>
      <ConfirmDialog
        confirmLabel="Delete account"
        onCancel={() => setOpen(false)}
        onConfirm={confirm}
        open={open}
        purpose="delete"
        title="Delete account?"
      >
        The account and its transactions are removed.
      </ConfirmDialog>
    </>
  );
}
