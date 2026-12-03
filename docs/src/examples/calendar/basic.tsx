import { useState } from 'react';
import { Calendar } from '@ksojecki/purpose-ui/forms';

export default function CalendarBasic() {
  const [date, setDate] = useState('2026-03-14');
  const [month, setMonth] = useState('2026-03');

  return (
    <div className="flex flex-col gap-2">
      <Calendar
        locale="en-GB"
        month={month}
        onMonthChange={setMonth}
        onValueChange={setDate}
        value={date}
      />
      <p className="text-sm">Selected: {date}</p>
    </div>
  );
}
