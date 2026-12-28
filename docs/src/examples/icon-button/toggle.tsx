import { useState } from 'react';
import { IconButton } from '@ksojecki/purpose-ui/actions';
import { TbEye, TbEyeOff } from 'react-icons/tb';

export default function IconButtonToggle() {
  const [hidden, setHidden] = useState(false);

  return (
    <IconButton
      icon={hidden ? <TbEyeOff /> : <TbEye />}
      label="Hide amounts"
      onClick={() => setHidden((current) => !current)}
      pressed={hidden}
      purpose="toggle"
    />
  );
}
