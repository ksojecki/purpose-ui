import { Button } from '@ksojecki/purpose-ui/actions';

export default function ButtonPurposes() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button purpose="save">Save</Button>
        <Button purpose="confirm">Confirm</Button>
        <Button purpose="proceed">Continue</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button purpose="create">Create</Button>
        <Button purpose="edit">Edit</Button>
        <Button purpose="retry">Retry</Button>
        <Button purpose="utility">Print</Button>
        <Button purpose="delete">Delete</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button purpose="cancel">Cancel</Button>
        <Button purpose="back">Back</Button>
        <Button purpose="dismiss">Dismiss</Button>
        <Button purpose="neutral">Neutral</Button>
      </div>
    </div>
  );
}
