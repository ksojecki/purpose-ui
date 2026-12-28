import { FloatingActionButton } from '@ksojecki/purpose-ui/actions';
import { TbPencil, TbPlus } from 'react-icons/tb';

export default function FloatingActionButtonPurposes() {
  return (
    <div className="relative h-40 overflow-hidden rounded-box border border-base-300">
      <FloatingActionButton
        className="absolute!"
        icon={<TbPlus />}
        label="Add item"
        placement="bottom-start"
        purpose="create"
      />
      <FloatingActionButton
        className="absolute!"
        icon={<TbPencil />}
        label="Edit page"
        placement="top-end"
        purpose="edit"
      />
    </div>
  );
}
