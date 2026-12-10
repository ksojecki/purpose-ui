import { useRef } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { CopyField } from '@ksojecki/purpose-ui/data';
import { Alert } from '@ksojecki/purpose-ui/feedback';
import { ModalWindow, type ModalWindowApi } from '@ksojecki/purpose-ui/overlays';

const token = 'pat_EXAMPLE0000aaaaBBBBccccDDDDeeeeFFFF_7Qx';

export default function CopyFieldTokenDialog() {
  const modal = useRef<ModalWindowApi>(null);

  return (
    <>
      <Button onClick={() => modal.current?.show()} purpose="create">
        Create token
      </Button>
      <ModalWindow
        actions={
          <Button onClick={() => modal.current?.close()} purpose="confirm">
            I’ve copied it
          </Button>
        }
        api={modal}
        closeLabel="Close"
        size="sm"
        title="Token created"
      >
        <div className="flex flex-col gap-4">
          <CopyField hint="CI deploy · read and write" label="Access token" value={token} />
          <Alert announce={false} purpose="warning">
            This is the only time the token is shown. Copy it before you close this window.
          </Alert>
        </div>
      </ModalWindow>
    </>
  );
}
