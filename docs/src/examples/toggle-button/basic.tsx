import { useState } from 'react';
import { ToggleButton } from '@ksojecki/purpose-ui/actions';
import { TbEye, TbEyeOff } from '@ksojecki/purpose-ui/icons';

export default function ToggleButtonBasic() {
  const [ignored, setIgnored] = useState(false);

  return (
    <ToggleButton
      icon={<TbEye />}
      label="Ignore transaction"
      onPressedChange={setIgnored}
      pressed={ignored}
      pressedIcon={<TbEyeOff />}
    />
  );
}
