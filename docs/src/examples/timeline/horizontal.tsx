import { Timeline } from '@ksojecki/purpose-ui/data';

export default function TimelineHorizontal() {
  return (
    <Timeline
      aria-label="Release steps"
      orientation="horizontal"
      items={[
        { title: 'Build', purpose: 'success', status: 'Passed' },
        { title: 'Test', purpose: 'success', status: 'Passed' },
        { title: 'Deploy', purpose: 'error', status: 'Failed' },
        { title: 'Announce' },
      ]}
    />
  );
}
