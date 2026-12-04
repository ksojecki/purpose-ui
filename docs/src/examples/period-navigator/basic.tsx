import { useState } from 'react';
import { PeriodNavigator } from '@ksojecki/purpose-ui/navigation';

const MONTHS = ['January 2026', 'February 2026', 'March 2026', 'April 2026'];

export default function PeriodNavigatorBasic() {
  const [index, setIndex] = useState(2);

  return (
    <PeriodNavigator
      label={MONTHS[index]}
      nextDisabled={index === MONTHS.length - 1}
      nextLabel="Next month"
      onNext={() => setIndex(index + 1)}
      onPrevious={() => setIndex(index - 1)}
      previousDisabled={index === 0}
      previousLabel="Previous month"
    />
  );
}
