import { CopyButton } from '@ksojecki/purpose-ui/actions';
import { ToastProvider, useToast } from '@ksojecki/purpose-ui/feedback';

function TokenRow() {
  const toast = useToast();
  return (
    <div className="flex items-center gap-2">
      <code>tok_4f9a2c</code>
      <CopyButton
        copiedLabel="Token copied"
        failedLabel="Could not copy the token"
        label="Copy token"
        onCopyResult={(result) => {
          if (result === 'failed') {
            toast.show('Could not copy the token. Select it and copy it by hand.', {
              purpose: 'error',
            });
          }
        }}
        value="tok_4f9a2c"
      />
    </div>
  );
}

export default function CopyButtonToast() {
  return (
    <ToastProvider>
      <TokenRow />
    </ToastProvider>
  );
}
