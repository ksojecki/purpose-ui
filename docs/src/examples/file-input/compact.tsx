import { FileInput } from '@ksojecki/purpose-ui/forms';

export default function FileInputCompact() {
  return (
    <div className="max-w-xl">
      <FileInput
        accept="image/jpeg,image/png,image/webp"
        controlSize="sm"
        label="Profile photo"
        requirements="JPEG, PNG or WebP up to 5 MB."
      />
    </div>
  );
}
