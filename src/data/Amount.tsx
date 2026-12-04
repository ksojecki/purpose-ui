import { useCallback, useState, type ComponentPropsWithoutRef } from 'react';
import { joinClassNames } from '../internal/classNames';

export interface AmountProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /** ISO 4217 currency code, such as `PLN`. */
  currency: string;
  /**
   * BCP 47 locale for the number format. Without it `Amount` uses the `lang` of the nearest ancestor,
   * then the browser locale. Server-rendered apps pass it, since the first render has no ancestor to read.
   */
  locale?: string;
  /**
   * Show a plus sign on positive values and colour them by sign: green ink for income, red ink for expense.
   * The sign is always in the text, so colour is never the only signal.
   *
   * @default false
   */
  signed?: boolean;
  value: number;
}

// Literal class names so Tailwind's scanner picks them up.
const POSITIVE_CLASS_NAME = 'text-(--color-success-ink)';
const NEGATIVE_CLASS_NAME = 'text-(--color-error-ink)';

function signClassName(value: number, signed: boolean) {
  if (!signed || value === 0) {
    return undefined;
  }
  return value > 0 ? POSITIVE_CLASS_NAME : NEGATIVE_CLASS_NAME;
}

/**
 * Money with its sign. Formats with `Intl.NumberFormat`, uses tabular figures so columns line up, and with `signed` colours
 * income and expense with the success and error ink.
 *
 * @example
 * ```tsx
 * <Amount currency="PLN" locale="pl-PL" signed value={-1234.5} />
 * ```
 *
 * @intent amount, money, currency, number with sign
 */
export function Amount({
  className,
  currency,
  locale,
  signed = false,
  value,
  ...rest
}: AmountProps) {
  const [ancestorLang, setAncestorLang] = useState<string>();
  const readAncestorLang = useCallback((element: HTMLSpanElement | null) => {
    if (element) {
      setAncestorLang(element.closest('[lang]')?.getAttribute('lang') ?? undefined);
    }
  }, []);

  const text = new Intl.NumberFormat(locale ?? ancestorLang, {
    currency,
    signDisplay: signed ? 'exceptZero' : 'auto',
    style: 'currency',
  }).format(value);

  return (
    <span
      {...rest}
      className={joinClassNames('tabular-nums', signClassName(value, signed), className)}
      ref={readAncestorLang}
    >
      {text}
    </span>
  );
}
