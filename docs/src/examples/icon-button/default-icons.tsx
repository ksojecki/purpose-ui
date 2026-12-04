import { IconButton } from '@ksojecki/purpose-ui/actions';

export default function IconButtonDefaultIcons() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <IconButton label="Save" purpose="save" />
      <IconButton label="Confirm" purpose="confirm" />
      <IconButton label="Continue" purpose="proceed" />
      <IconButton label="Create" purpose="create" />
      <IconButton label="Edit" purpose="edit" />
      <IconButton label="Retry" purpose="retry" />
      <IconButton label="Delete" purpose="delete" />
      <IconButton label="Cancel" purpose="cancel" />
      <IconButton label="Back" purpose="back" />
      <IconButton label="Dismiss" purpose="dismiss" />
    </div>
  );
}
