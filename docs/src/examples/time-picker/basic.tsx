import { useState } from 'react';
import { TimePicker } from '@ksojecki/purpose-ui/forms';

export default function TimePickerBasic() {
  const [time, setTime] = useState('08:30');

  return (
    <div className="flex max-w-xs flex-col gap-2">
      <label className="text-sm font-semibold" htmlFor="docs-time">
        Departure
      </label>
      <TimePicker
        id="docs-time"
        label="Departure"
        onChange={setTime}
        selectHourLabel="Hour"
        selectMinuteLabel="Minute"
        value={time}
      />
    </div>
  );
}
