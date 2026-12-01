import { Popover } from '@ksojecki/purpose-ui/overlays';

export default function PopoverHelp() {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium">Walking time</span>
      <Popover
        trigger="?"
        triggerClassName="rounded-full"
        triggerLabel="About walking time"
        triggerSize="xs"
        triggerSquare
        triggerTone="default"
      >
        Walking time counts from your address to the first stop, at 5 km/h.
      </Popover>
    </div>
  );
}
