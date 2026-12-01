import { Button } from '@ksojecki/purpose-ui/actions';
import { ToastProvider, useToast } from '@ksojecki/purpose-ui/feedback';

function SaveButton() {
  const toast = useToast();
  return (
    <Button onClick={() => toast.show('Saved.', { purpose: 'success' })} purpose="save">
      Save
    </Button>
  );
}

export default function ToastProviderBasic() {
  return (
    <ToastProvider>
      <SaveButton />
    </ToastProvider>
  );
}
