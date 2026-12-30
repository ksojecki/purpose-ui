import { fireEvent, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { IconProvider } from '../../icons/IconProvider';
import { render as renderWithIcons } from '../../internal/renderWithIcons';
import { tablerIcons } from '../../tabler-icons';
import { MarkdownEditor } from './MarkdownEditor';

describe('MarkdownEditor', () => {
  it('supports controlled value and onChange', () => {
    const handleChange = vi.fn<(next: string) => void>();
    renderWithIcons(<MarkdownEditor label="Notes" onChange={handleChange} value="Hello" />);

    const textarea = screen.getByRole('textbox', { name: 'Notes' });
    expect(textarea).toHaveValue('Hello');

    fireEvent.change(textarea, { target: { value: 'Hello world' } });
    expect(handleChange).toHaveBeenCalledWith('Hello world');
  });

  it('supports uncontrolled defaultValue', () => {
    renderWithIcons(<MarkdownEditor defaultValue="Draft" label="Notes" />);

    const textarea = screen.getByRole('textbox', { name: 'Notes' });
    expect(textarea).toHaveValue('Draft');

    fireEvent.change(textarea, { target: { value: 'Updated draft' } });
    expect(textarea).toHaveValue('Updated draft');
  });

  it('wires Field label, hint, error, aria-invalid, and aria-describedby', () => {
    renderWithIcons(
      <MarkdownEditor error="Required" hint="Supports Markdown." id="bio" label="Bio" />,
    );

    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(textarea).toHaveAttribute('aria-describedby', 'bio-hint bio-error');
    expect(screen.getByText('Supports Markdown.')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });

  it('applies toolbar formatting actions to the selection', () => {
    const handleChange = vi.fn<(next: string) => void>();
    renderWithIcons(
      <MarkdownEditor defaultValue="important" label="Body" onChange={handleChange} />,
    );

    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Body' });
    textarea.focus();
    textarea.setSelectionRange(0, 9);

    fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    expect(textarea).toHaveValue('**important**');
    expect(handleChange).toHaveBeenLastCalledWith('**important**');

    fireEvent.change(textarea, { target: { value: 'word' } });
    textarea.setSelectionRange(0, 4);
    fireEvent.click(screen.getByRole('button', { name: 'Italic' }));
    expect(textarea).toHaveValue('*word*');

    fireEvent.change(textarea, { target: { value: 'docs' } });
    textarea.setSelectionRange(0, 4);
    fireEvent.click(screen.getByRole('button', { name: 'Link' }));
    expect(textarea).toHaveValue('[docs](https://)');

    fireEvent.change(textarea, { target: { value: 'x' } });
    textarea.setSelectionRange(0, 1);
    fireEvent.click(screen.getByRole('button', { name: 'Inline code' }));
    expect(textarea).toHaveValue('`x`');

    fireEvent.change(textarea, { target: { value: 'let a = 1;' } });
    textarea.setSelectionRange(0, 10);
    fireEvent.click(screen.getByRole('button', { name: 'Code block' }));
    expect(textarea).toHaveValue('```\nlet a = 1;\n```');

    fireEvent.change(textarea, { target: { value: 'Title' } });
    textarea.setSelectionRange(0, 5);
    fireEvent.click(screen.getByRole('button', { name: 'Heading' }));
    expect(textarea).toHaveValue('## Title');

    fireEvent.change(textarea, { target: { value: 'One\nTwo' } });
    textarea.setSelectionRange(0, 7);
    fireEvent.click(screen.getByRole('button', { name: 'Bullet list' }));
    expect(textarea).toHaveValue('- One\n- Two');

    fireEvent.change(textarea, { target: { value: 'One\nTwo' } });
    textarea.setSelectionRange(0, 7);
    fireEvent.click(screen.getByRole('button', { name: 'Numbered list' }));
    expect(textarea).toHaveValue('1. One\n2. Two');

    fireEvent.change(textarea, { target: { value: 'Note' } });
    textarea.setSelectionRange(0, 4);
    fireEvent.click(screen.getByRole('button', { name: 'Blockquote' }));
    expect(textarea).toHaveValue('> Note');
  });

  it('supports Ctrl/Cmd + B, I, K shortcuts and ignores IME composition', () => {
    renderWithIcons(<MarkdownEditor defaultValue="hello" label="Body" />);
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Body' });
    textarea.focus();
    textarea.setSelectionRange(0, 5);

    fireEvent.keyDown(textarea, { key: 'b', ctrlKey: true });
    expect(textarea).toHaveValue('**hello**');

    fireEvent.change(textarea, { target: { value: 'hello' } });
    textarea.setSelectionRange(0, 5);
    fireEvent.keyDown(textarea, { key: 'i', metaKey: true });
    expect(textarea).toHaveValue('*hello*');

    fireEvent.change(textarea, { target: { value: 'hello' } });
    textarea.setSelectionRange(0, 5);
    fireEvent.keyDown(textarea, { key: 'k', ctrlKey: true });
    expect(textarea).toHaveValue('[hello](https://)');

    fireEvent.change(textarea, { target: { value: 'hello' } });
    textarea.setSelectionRange(0, 5);
    const composingEvent = new KeyboardEvent('keydown', {
      key: 'b',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(composingEvent, 'isComposing', { value: true });
    textarea.dispatchEvent(composingEvent);
    expect(textarea).toHaveValue('hello');
  });

  it('uses execCommand insertText when available to preserve browser undo', () => {
    const execCommand = vi
      .fn<(command: string, ui: boolean, text: string) => boolean>()
      .mockImplementation((_command, _ui, text) => {
        const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Undo test' });
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value = `${textarea.value.slice(0, start)}${text}${textarea.value.slice(end)}`;
        return true;
      });
    const originalExecCommand = document.execCommand;
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: execCommand,
    });

    try {
      const handleChange = vi.fn<(next: string) => void>();
      renderWithIcons(
        <MarkdownEditor defaultValue="note" label="Undo test" onChange={handleChange} />,
      );
      const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Undo test' });
      textarea.focus();
      textarea.setSelectionRange(0, 4);

      fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
      expect(execCommand).toHaveBeenCalledWith('insertText', false, '**note**');
      expect(handleChange).toHaveBeenCalledWith('**note**');
    } finally {
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        value: originalExecCommand,
      });
    }
  });

  it('navigates toolbar buttons with arrow keys using a single tab stop', () => {
    renderWithIcons(<MarkdownEditor label="Notes" />);

    const toolbar = screen.getByRole('toolbar', { name: 'Markdown formatting' });
    const buttons = Array.from(toolbar.querySelectorAll('button'));
    expect(buttons[0]).toHaveAttribute('tabindex', '0');
    expect(buttons[1]).toHaveAttribute('tabindex', '-1');

    buttons[0]?.focus();
    fireEvent.keyDown(toolbar, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(buttons[1]);
    expect(buttons[0]).toHaveAttribute('tabindex', '-1');
    expect(buttons[1]).toHaveAttribute('tabindex', '0');

    fireEvent.keyDown(toolbar, { key: 'End' });
    expect(document.activeElement).toBe(buttons[buttons.length - 1]);

    fireEvent.keyDown(toolbar, { key: 'Home' });
    expect(document.activeElement).toBe(buttons[0]);

    fireEvent.keyDown(toolbar, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(buttons[buttons.length - 1]);
  });

  it('switches between Write, Preview, and Split modes and sanitises preview', () => {
    renderWithIcons(
      <MarkdownEditor
        defaultValue={'# Heading\n\n<script>alert(1)</script> [bad](javascript:alert(1))'}
        label="Notes"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    expect(screen.queryByRole('textbox', { name: 'Notes' })).toBeNull();

    const previewRegion = screen.getByRole('region', { name: 'Markdown preview' });
    expect(screen.getByRole('heading', { level: 1, name: 'Heading' })).toBeInTheDocument();
    expect(previewRegion.querySelector('script')).toBeNull();
    expect(previewRegion.querySelector('a')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Split' }));
    expect(screen.getByRole('textbox', { name: 'Notes' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Markdown preview' })).toBeInTheDocument();
  });

  it('shows empty preview text and supports custom renderPreview and labels', () => {
    renderWithIcons(
      <MarkdownEditor
        allowSplit={false}
        defaultMode="preview"
        label="Opis"
        labels={{
          write: 'Edytuj',
          preview: 'Podgląd',
          emptyPreview: 'Brak treści.',
          bold: 'Pogrubienie',
        }}
      />,
    );

    expect(screen.getByText('Brak treści.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edytuj' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Podgląd' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pogrubienie' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Split' })).toBeNull();
  });

  it('renders custom renderPreview when provided', () => {
    renderWithIcons(
      <MarkdownEditor
        defaultMode="preview"
        defaultValue="Custom content"
        label="Notes"
        renderPreview={(text) => <div data-testid="custom-preview">{text.toUpperCase()}</div>}
      />,
    );

    expect(screen.getByTestId('custom-preview')).toHaveTextContent('CUSTOM CONTENT');
  });

  it('blocks formatting when disabled or readOnly', () => {
    const handleChange = vi.fn<(next: string) => void>();
    renderWithIcons(
      <MarkdownEditor defaultValue="Locked" label="Notes" onChange={handleChange} readOnly />,
    );

    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Notes' });
    expect(screen.getByRole('button', { name: 'Bold' })).toBeDisabled();
    fireEvent.keyDown(textarea, { key: 'b', ctrlKey: true });
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('keeps the textarea mounted in Preview mode for form submission and undo history', () => {
    const { container } = renderWithIcons(
      <form>
        <MarkdownEditor defaultValue="Draft note" label="Notes" name="notes" required />
      </form>,
    );

    const textareaBefore = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Notes' });
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));

    expect(screen.queryByRole('textbox', { name: 'Notes' })).not.toBeInTheDocument();
    const form = container.querySelector('form');
    expect(form).not.toBeNull();
    expect(new FormData(form as HTMLFormElement).get('notes')).toBe('Draft note');

    fireEvent.click(screen.getByRole('button', { name: 'Write' }));
    const textareaAfter = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Notes' });
    expect(textareaAfter).toBe(textareaBefore);
  });

  it('aligns formatting offsets when initial value contains CRLF line endings', () => {
    renderWithIcons(<MarkdownEditor defaultValue={'line one\r\nline two'} label="Notes" />);

    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Notes' });
    textarea.focus();
    const twoStart = textarea.value.indexOf('two');
    textarea.setSelectionRange(twoStart, twoStart + 3);
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }));

    expect(textarea.value).toBe('line one\nline **two**');
  });

  it('respects line boundaries when selection ends at a newline or starts on a blank first line', () => {
    renderWithIcons(<MarkdownEditor defaultValue={'first\nsecond'} label="Notes" />);

    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Notes' });
    textarea.focus();
    textarea.setSelectionRange(0, 6);
    fireEvent.click(screen.getByRole('button', { name: 'Bullet list' }));
    expect(textarea.value).toBe('- first\nsecond');

    fireEvent.change(textarea, { target: { value: '\nsecond' } });
    textarea.setSelectionRange(0, 0);
    fireEvent.click(screen.getByRole('button', { name: 'Heading' }));
    expect(textarea.value).toBe('## Heading\nsecond');
  });

  it('renders cleanly during SSR', () => {
    const html = renderToStaticMarkup(
      <IconProvider icons={tablerIcons}>
        <MarkdownEditor defaultValue="**SSR**" label="Notes" />
      </IconProvider>,
    );

    expect(html).toContain('Notes');
    expect(html).toContain('**SSR**');
    expect(html).toContain('role="toolbar"');
  });
});
