import { Status } from '@ksojecki/purpose-ui/feedback';

export default function StatusBasic() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <span className="inline-flex items-center gap-2">
          <Status purpose="info" /> Syncing
        </span>
        <span className="inline-flex items-center gap-2">
          <Status purpose="success" /> Online
        </span>
        <span className="inline-flex items-center gap-2">
          <Status purpose="warning" /> Degraded
        </span>
        <span className="inline-flex items-center gap-2">
          <Status purpose="error" /> Offline
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Status size="xs" purpose="success" label="Extra small" />
        <Status size="sm" purpose="success" label="Small" />
        <Status size="md" purpose="success" label="Medium" />
        <Status size="lg" purpose="success" label="Large" />
      </div>
    </div>
  );
}
