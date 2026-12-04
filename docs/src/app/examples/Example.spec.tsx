import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Example } from './Example';

describe('Example link handling', () => {
  it('keeps the page when a preview link is clicked', () => {
    render(
      <MemoryRouter>
        <Example name="back-link/basic" />
      </MemoryRouter>,
    );
    const link = screen.getAllByRole('link')[0];
    const click = createEvent.click(link);

    fireEvent(link, click);

    expect(click.defaultPrevented).toBe(true);
  });

  it('lets a download link save its file', () => {
    render(<Example name="download-button/basic" />);
    const link = screen.getByRole('link', { name: 'Download report' });
    const click = createEvent.click(link);

    fireEvent(link, click);

    expect(click.defaultPrevented).toBe(false);
  });

  it('lets a link to an anchor on the same page jump', () => {
    render(<Example name="skip-link/basic" />);
    const link = screen.getByRole('link', { name: 'Skip to content' });
    const click = createEvent.click(link);

    fireEvent(link, click);

    expect(click.defaultPrevented).toBe(false);
  });
});
