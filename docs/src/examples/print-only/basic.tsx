import { PrintButton } from '@ksojecki/purpose-ui/actions';
import { PrintOnly } from '@ksojecki/purpose-ui/layout';

export default function PrintOnlyBasic() {
  return (
    <div className="flex flex-col gap-3">
      <PrintButton />
      <PrintOnly>Printed from recipes.example.com</PrintOnly>
    </div>
  );
}
