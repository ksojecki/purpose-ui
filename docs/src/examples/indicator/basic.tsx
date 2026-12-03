import { Button } from '@ksojecki/purpose-ui/actions';
import { Indicator } from '@ksojecki/purpose-ui/layout';

export default function IndicatorBasic() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Indicator content="3" label="3 unread">
        <Button>Inbox</Button>
      </Indicator>
      <Indicator content="Sold out" purpose="error" placement="bottom-start" label="Sold out">
        <Button>Ticket</Button>
      </Indicator>
      <Indicator content="New" purpose="highlight" placement="top-start">
        <Button>Offers</Button>
      </Indicator>
      <Indicator content="0" hidden>
        <Button>Alerts</Button>
      </Indicator>
    </div>
  );
}
