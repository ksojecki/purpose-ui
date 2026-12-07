import { Button } from '@ksojecki/purpose-ui/actions';
import { TbFileExport } from '@ksojecki/purpose-ui/icons';

export default function ButtonIcon() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button icon purpose="retry">
        Retry
      </Button>
      <Button icon purpose="back">
        Back
      </Button>
      <Button icon={<TbFileExport />} purpose="utility">
        Export
      </Button>
      <Button icon isLoading purpose="save">
        Saving
      </Button>
    </div>
  );
}
