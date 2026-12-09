import { Button, usePrint } from '@ksojecki/purpose-ui/actions';
import { TbPrinter } from '@ksojecki/purpose-ui/icons';
import { ScreenOnly } from '@ksojecki/purpose-ui/layout';

export default function ScreenOnlyBasic() {
  const print = usePrint();

  return (
    <div className="flex flex-col gap-3">
      <ScreenOnly>
        <Button
          icon={<TbPrinter />}
          isLoading={print.isPending}
          onClick={() => void print.run()}
          purpose="utility"
        >
          Print
        </Button>
      </ScreenOnly>
      <p>The recipe text prints. The button above does not.</p>
    </div>
  );
}
