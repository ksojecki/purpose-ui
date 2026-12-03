import { useState } from 'react';
import { Rating } from '@ksojecki/purpose-ui/forms';

export default function RatingBasic() {
  const [score, setScore] = useState(3);

  return (
    <div className="flex flex-col gap-3">
      <Rating label="Rate this recipe" onValueChange={setScore} value={score} />
      <Rating label="Average score" readOnly value={4} />
    </div>
  );
}
