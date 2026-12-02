import type { ReactNode } from 'react';

/**
 * Controls beside a sticky preview at `lg`; below it the preview is a sticky strip above the
 * controls, at most half the screen high; controls scroll to below it when focused. On short screens the strip scrolls with the page.
 */
export function Workbench({ controls, preview }: { controls: ReactNode; preview: ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)] lg:items-start">
      <div className="min-w-0 max-lg:[&_*]:scroll-mt-[50dvh]">{controls}</div>
      <section
        aria-label="Preview"
        className="sticky top-0 z-10 order-first max-h-[50dvh] min-w-0 overflow-y-auto border-b border-(--paper-border) bg-base-100 py-2 lg:order-none lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:border-b-0 lg:py-0 [@media(max-height:500px)]:static [@media(max-height:500px)]:max-h-none"
      >
        {preview}
      </section>
    </div>
  );
}
