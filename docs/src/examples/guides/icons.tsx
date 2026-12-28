import { IconButton } from '@ksojecki/purpose-ui/actions';
import { IconProvider } from '@ksojecki/purpose-ui/icons';
import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';
import { TbTrashFilled } from 'react-icons/tb';

const icons = { ...tablerIcons, trash: TbTrashFilled };

export default function IconsExample() {
  return (
    <IconProvider icons={icons}>
      <div className="flex gap-2">
        <IconButton label="Delete" purpose="delete" />
        <IconButton label="Edit" purpose="edit" />
      </div>
    </IconProvider>
  );
}
