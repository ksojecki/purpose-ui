import { FloatingActionButton } from '@ksojecki/purpose-ui/actions';
import { TbPlus } from '@ksojecki/purpose-ui/icons';

export default function FloatingActionButtonBasic() {
  return (
    <div className="relative h-40 overflow-hidden rounded-box border border-base-300">
      <p className="p-4 text-sm">Page content. The button sits in the bottom end corner.</p>
      <FloatingActionButton
        className="absolute!"
        icon={<TbPlus />}
        label="New message"
        onClick={() => undefined}
      />
    </div>
  );
}
