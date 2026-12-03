import { CHART_SLOTS } from './theme-generator/tokens';

/** Chart slot (1–6) for a position in a series; the palette repeats after six. */
export function chartSlot(index: number) {
  return CHART_SLOTS[index % CHART_SLOTS.length];
}

/** `var(--chart-<n>)` for a position in a series. */
export function chartColour(index: number) {
  return `var(--chart-${chartSlot(index)}, var(--color-neutral))`;
}

/** A stable chart slot for a text, so the same name always gets the same colour. */
export function chartSlotForText(text: string) {
  let hash = 0;
  for (const character of text) {
    hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0;
  }
  return chartSlot(hash);
}
