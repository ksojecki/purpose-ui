import { Button, usePrint } from '@ksojecki/purpose-ui/actions';
import { TbPrinter } from '@ksojecki/purpose-ui/icons';
import { PrintOnly } from '@ksojecki/purpose-ui/layout';

export default function PrintOnlyBasic() {
  const print = usePrint();

  return (
    <div className="flex flex-col gap-3">
      <Button
        icon={<TbPrinter />}
        isLoading={print.isPending}
        onClick={() => void print.run()}
        purpose="utility"
      >
        Print
      </Button>
      <PrintOnly>Printed from recipes.example.com</PrintOnly>
    </div>
  );
}
