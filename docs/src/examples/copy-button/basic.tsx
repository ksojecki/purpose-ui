import { CopyButton } from '@ksojecki/purpose-ui/actions';
import { Input } from '@ksojecki/purpose-ui/forms';

const shareUrl = 'https://example.com/share/42';

export default function CopyButtonBasic() {
  return (
    <div className="flex items-end gap-2">
      <div className="min-w-0 flex-1">
        <Input label="Share link" readOnly value={shareUrl} />
      </div>
      <div className="pb-1">
        <CopyButton label="Copy share link" value={shareUrl} />
      </div>
    </div>
  );
}
