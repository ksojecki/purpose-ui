import { PrintButton } from '@ksojecki/purpose-ui/actions';

export default function PrintButtonBasic() {
  return (
    <div className="flex items-center gap-2">
      <PrintButton />
      <PrintButton iconOnly label="Print recipe" />
    </div>
  );
}
