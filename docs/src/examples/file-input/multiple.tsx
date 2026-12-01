import { useState } from 'react';
import { FileInput } from '@ksojecki/purpose-ui/forms';

export default function FileInputMultiple() {
  const [rejected, setRejected] = useState<string[]>([]);
  return (
    <div className="max-w-sm">
      <FileInput
        accept="image/*"
        hint={rejected.length > 0 ? `Not added: ${rejected.join(', ')}` : 'PNG, JPEG or WebP.'}
        label="Photos"
        multiple
        onChange={() => {
          setRejected([]);
        }}
        onReject={(files) => {
          setRejected(files.map((file) => file.name));
        }}
        rejectText="Only images can be added."
      />
    </div>
  );
}
