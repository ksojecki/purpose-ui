import { useState } from 'react';
import { Button } from '@ksojecki/purpose-ui/actions';
import { Input } from '@ksojecki/purpose-ui/forms';
import { Popover } from '@ksojecki/purpose-ui/overlays';

export default function PopoverForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Groceries');

  return (
    <Popover
      contentClassName="w-72"
      onOpenChange={setOpen}
      open={open}
      trigger={`Rename “${name}”`}
    >
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get('name');
          if (typeof value === 'string' && value.trim()) {
            setName(value.trim());
          }
          setOpen(false);
        }}
      >
        <Input defaultValue={name} label="Category name" name="name" />
        <Button purpose="save" size="sm" type="submit">
          Save
        </Button>
      </form>
    </Popover>
  );
}
