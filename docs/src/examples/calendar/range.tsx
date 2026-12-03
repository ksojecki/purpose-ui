import { useState } from 'react';
import { Calendar } from '@ksojecki/purpose-ui/forms';

export default function CalendarRange() {
  const [date, setDate] = useState('');
  const [month, setMonth] = useState('2026-03');

  return (
    <Calendar
      locale="de-DE"
      max="2026-03-25"
      min="2026-03-10"
      month={month}
      nextLabel="Nächster Monat"
      onMonthChange={setMonth}
      onValueChange={setDate}
      previousLabel="Vorheriger Monat"
      value={date}
    />
  );
}
