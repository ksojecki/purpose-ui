import { CopyField } from '@ksojecki/purpose-ui/data';

export default function CopyFieldBasic() {
  return (
    <div className="flex flex-col gap-4">
      <CopyField label="Share link" value="https://example.com/share/42" />
      <CopyField
        hint="Use it in the Authorization header."
        label="Webhook signing key"
        value="whsec_EXAMPLE0000aaaaBBBBccccDDDDeeeeFFFF"
      />
    </div>
  );
}
