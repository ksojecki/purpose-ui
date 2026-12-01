interface ImportMetaEnv {
  /** `next` for dev docs built from the `next` branch; anything else is stable. */
  readonly UI_DOCS_CHANNEL: string;
  /** Origin the docs are deployed under, for links to the sibling channel. */
  readonly UI_DOCS_SITE: string;
}
