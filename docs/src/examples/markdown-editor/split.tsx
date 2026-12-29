import { MarkdownEditor } from '@ksojecki/purpose-ui/forms';

export default function MarkdownEditorSplit() {
  return (
    <MarkdownEditor
      defaultMode="split"
      defaultValue={
        '### Checklist\n\n- [x] Draft specification\n- [ ] Review preview\n\n> Keep formatting quiet.'
      }
      label="Announcement"
      rows={5}
    />
  );
}
