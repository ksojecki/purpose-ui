/** The part of jsdom the pre-render link check uses; `@types/jsdom` would change DOM types for other packages. */
declare module 'jsdom' {
  export class JSDOM {
    constructor(html: string);
    readonly window: Window & typeof globalThis;
  }
}
