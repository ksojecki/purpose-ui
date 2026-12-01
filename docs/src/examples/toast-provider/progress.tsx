import { Button } from '@ksojecki/purpose-ui/actions';
import { ToastProvider, useToast } from '@ksojecki/purpose-ui/feedback';

function ImportButton() {
  const toast = useToast();
  const runImport = () => {
    const id = toast.show('Importing…', { duration: null });
    setTimeout(() => {
      toast.dismiss(id);
      toast.show('Imported 24 transactions.', { purpose: 'success' });
    }, 1500);
  };
  return <Button onClick={runImport}>Import</Button>;
}

export default function ToastProviderProgress() {
  return (
    <ToastProvider position="top-end">
      <ImportButton />
    </ToastProvider>
  );
}
