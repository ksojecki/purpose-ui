import { useId, useRef, type KeyboardEvent } from 'react';

export interface RatingProps {
  /** Accessible name of the rating group, for example "Rate this recipe". */
  label: string;
  /** Current score, from 0 for none up to the maximum. */
  value: number;
  /** Called with the new score when the user picks a star or moves with the arrow keys. */
  onValueChange?: (value: number) => void;
  /**
   * Number of stars.
   *
   * @default 5
   */
  max?: number;
  /**
   * Shows the score as an image named "value out of max" instead of radios.
   *
   * @default false
   */
  readOnly?: boolean;
}

const STAR_SIZE = 24;
const STAR_POINTS =
  '12,1.5 15.1,8.3 22.5,9.1 17,14.1 18.5,21.4 12,17.7 5.5,21.4 7,14.1 1.5,9.1 8.9,8.3';
// Forced colors replace theme colours, so filled stars are solid and empty stars are hollow outlines.
const FILLED_STAR_CLASS_NAME =
  'fill-accent stroke-accent forced-colors:fill-[CanvasText] forced-colors:stroke-[CanvasText]';
const EMPTY_STAR_CLASS_NAME =
  'fill-base-300 stroke-base-300 forced-colors:fill-transparent forced-colors:stroke-[CanvasText]';

function clampScore(score: number, max: number): number {
  return Math.min(Math.max(score, 1), max);
}

function starClassName(isFilled: boolean): string {
  if (isFilled) {
    return FILLED_STAR_CLASS_NAME;
  }
  return EMPTY_STAR_CLASS_NAME;
}

function scoreFromKey(key: string, value: number): number | null {
  if (key === 'ArrowRight' || key === 'ArrowDown') {
    return value + 1;
  }
  if (key === 'ArrowLeft' || key === 'ArrowUp') {
    return value - 1;
  }
  return null;
}

/**
 * A star rating. Editable ratings are a native radio group, so Tab enters the group and the
 * arrow keys change the score. With `readOnly` it renders one image named "value out of max".
 *
 * @example
 * ```tsx
 * <Rating label="Rate this recipe" onValueChange={setScore} value={score} />
 * ```
 *
 * @intent rating, stars
 */
export function Rating({ label, max = 5, onValueChange, readOnly = false, value }: RatingProps) {
  const name = useId();
  const starRefs = useRef<Array<HTMLInputElement | null>>([]);
  const scores = Array.from({ length: max }, (_, index) => index + 1);

  if (readOnly) {
    return (
      <svg
        aria-label={`${value} out of ${max}`}
        className="h-6"
        role="img"
        viewBox={`0 0 ${max * STAR_SIZE} ${STAR_SIZE}`}
        width={max * STAR_SIZE}
      >
        {scores.map((score) => (
          <polygon
            className={starClassName(score <= value)}
            key={score}
            points={STAR_POINTS}
            transform={`translate(${(score - 1) * STAR_SIZE} 0)`}
          />
        ))}
      </svg>
    );
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const nextScore = scoreFromKey(event.key, value);
    if (nextScore === null) {
      return;
    }
    event.preventDefault();
    const clamped = clampScore(nextScore, max);
    onValueChange?.(clamped);
    starRefs.current[clamped - 1]?.focus();
  };

  return (
    <div aria-label={label} className="inline-flex gap-1" role="radiogroup">
      {scores.map((score) => (
        <label
          className="relative inline-flex cursor-pointer rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          key={score}
        >
          <input
            aria-label={`${score} of ${max}`}
            checked={score === value}
            className="peer sr-only"
            name={name}
            onKeyDown={handleKeyDown}
            onChange={() => onValueChange?.(score)}
            ref={(element) => {
              starRefs.current[score - 1] = element;
            }}
            type="radio"
            value={score}
          />
          <svg aria-hidden="true" className="h-6 w-6" viewBox={`0 0 ${STAR_SIZE} ${STAR_SIZE}`}>
            <polygon className={starClassName(score <= value)} points={STAR_POINTS} />
          </svg>
        </label>
      ))}
    </div>
  );
}
