export interface MarkdownEditorLabels {
  /** Accessible name of the formatting toolbar (`role="toolbar"`). */
  toolbar: string;
  /** Accessible name of the Write / Preview / Split mode switcher. */
  modeSwitcher: string;
  /** Label for the Write mode button. */
  write: string;
  /** Label for the Preview mode button. */
  preview: string;
  /** Label for the Split mode button on wide screens. */
  split: string;
  /** Accessible name of the rendered preview region. */
  previewRegion: string;
  /** Text shown in Preview when the editor value is blank. */
  emptyPreview: string;
  /** Accessible name and tooltip for the heading toolbar button. */
  heading: string;
  /** Accessible name and tooltip for the bold toolbar button. */
  bold: string;
  /** Accessible name and tooltip for the italic toolbar button. */
  italic: string;
  /** Accessible name and tooltip for the link toolbar button. */
  link: string;
  /** Accessible name and tooltip for the inline code toolbar button. */
  inlineCode: string;
  /** Accessible name and tooltip for the code block toolbar button. */
  codeBlock: string;
  /** Accessible name and tooltip for the bullet list toolbar button. */
  bulletList: string;
  /** Accessible name and tooltip for the numbered list toolbar button. */
  numberedList: string;
  /** Accessible name and tooltip for the blockquote toolbar button. */
  blockquote: string;
}

export const DEFAULT_MARKDOWN_EDITOR_LABELS: MarkdownEditorLabels = {
  toolbar: 'Markdown formatting',
  modeSwitcher: 'Editor view',
  write: 'Write',
  preview: 'Preview',
  split: 'Split',
  previewRegion: 'Markdown preview',
  emptyPreview: 'Nothing to preview yet.',
  heading: 'Heading',
  bold: 'Bold',
  italic: 'Italic',
  link: 'Link',
  inlineCode: 'Inline code',
  codeBlock: 'Code block',
  bulletList: 'Bullet list',
  numberedList: 'Numbered list',
  blockquote: 'Blockquote',
};
