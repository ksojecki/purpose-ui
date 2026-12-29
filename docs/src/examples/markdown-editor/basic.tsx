import { useState } from 'react';
import { MarkdownEditor } from '@ksojecki/purpose-ui/forms';

const INITIAL_NOTES = `## Release highlights

- **Faster builds** across all packages
- Safe *Markdown* preview inside \`Prose\`
- [Component docs](https://sojecki.pl/ui/)`;

export default function MarkdownEditorBasic() {
  const [value, setValue] = useState(INITIAL_NOTES);

  return (
    <div className="max-w-2xl">
      <MarkdownEditor
        hint="Supports CommonMark and GFM. Use Ctrl/Cmd + B, I, or K for formatting."
        label="Notes"
        onChange={setValue}
        placeholder="Write Markdown here"
        rows={6}
        value={value}
      />
    </div>
  );
}
