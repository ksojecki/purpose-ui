import { FileInput } from '@ksojecki/purpose-ui/forms';

export default function FileInputBasic() {
  return (
    <div className="max-w-sm">
      <FileInput accept="application/pdf" label="Attachment" requirements="PDF up to 5 MB." />
    </div>
  );
}
