import { Button, useGoBack, usePrint } from '@ksojecki/purpose-ui/actions';
import { TbPrinter } from '@ksojecki/purpose-ui/icons';

export default function ActionHooksButtons() {
  const goBack = useGoBack({ onNoHistory: () => window.alert('Nothing to go back to') });
  const print = usePrint();

  return (
    <div className="flex flex-wrap gap-2">
      <Button icon onClick={goBack} purpose="back">
        Back
      </Button>
      <Button icon purpose="retry">
        Retry
      </Button>
      <Button
        icon={<TbPrinter />}
        isLoading={print.isPending}
        onClick={() => void print.run()}
        purpose="utility"
      >
        Print
      </Button>
    </div>
  );
}
