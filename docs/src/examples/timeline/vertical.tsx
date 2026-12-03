import { Timeline } from '@ksojecki/purpose-ui/data';

export default function TimelineVertical() {
  return (
    <Timeline
      aria-label="Order history"
      items={[
        {
          title: 'Order placed',
          time: '1 March 2026',
          dateTime: '2026-03-01',
          purpose: 'success',
          status: 'Done',
        },
        {
          title: 'Payment received',
          time: '1 March 2026',
          dateTime: '2026-03-01',
          purpose: 'success',
          status: 'Done',
        },
        {
          title: 'Shipped',
          time: '3 March 2026',
          dateTime: '2026-03-03',
          description: 'The parcel left the warehouse.',
          purpose: 'info',
          status: 'In transit',
        },
        { title: 'Delivery', purpose: 'warning', status: 'Delayed' },
      ]}
    />
  );
}
