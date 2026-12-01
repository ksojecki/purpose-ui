import { Button } from '@ksojecki/purpose-ui/actions';
import { TbPlus } from '@ksojecki/purpose-ui/icons';

export default function ButtonStates() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button purpose="create">
        <TbPlus aria-hidden="true" />
        With icon
      </Button>
      <Button disabled>Disabled</Button>
      <Button isLoading purpose="save">
        Saving
      </Button>
    </div>
  );
}
