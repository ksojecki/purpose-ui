import { PrintButton } from '@ksojecki/purpose-ui/actions';
import { ScreenOnly } from '@ksojecki/purpose-ui/layout';

export default function ScreenOnlyBasic() {
  return (
    <div className="flex flex-col gap-3">
      <ScreenOnly>
        <PrintButton />
      </ScreenOnly>
      <p>The recipe text prints. The button above does not.</p>
    </div>
  );
}
