import { render, screen } from '@testing-library/react';
import { Paragraph } from './Paragraph';

describe('Paragraph', () => {
  it('sets no text colour of its own, so it follows its container', () => {
    render(<Paragraph>Upload failed.</Paragraph>);

    expect(screen.getByText('Upload failed.').className).not.toMatch(/text-base-content/);
  });

  it('mutes the inherited colour', () => {
    render(<Paragraph tone="muted">Updated two hours ago.</Paragraph>);

    expect(screen.getByText('Updated two hours ago.').className).toContain('text-current/70');
  });
});
