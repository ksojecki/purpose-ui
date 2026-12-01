import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { NextVersionLink, PreviewNotice } from './ChannelLinks';

function stubVersionJson(response: Response) {
  const fetchMock = vi.fn<() => Promise<Response>>(() => Promise.resolve(response));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('PreviewNotice', () => {
  it('names the dev version and links to the stable docs', () => {
    render(
      <MemoryRouter>
        <PreviewNotice stableUrl="https://sojecki.pl/ui/" version="0.5.0-next.1" />
      </MemoryRouter>,
    );
    expect(screen.getByText(/unreleased next version, 0\.5\.0-next\.1/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Read the stable docs' })).toHaveAttribute(
      'href',
      'https://sojecki.pl/ui/',
    );
  });
});

describe('NextVersionLink', () => {
  it('links to the next docs when they are newer', async () => {
    const fetchMock = stubVersionJson(Response.json({ version: '0.5.0-next.1' }));
    render(
      <MemoryRouter>
        <NextVersionLink currentVersion="0.4.0" nextBase="/ui/next/" />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('link', { name: 'Next version' })).toHaveAttribute(
      'href',
      `${window.location.origin}/ui/next/`,
    );
    expect(fetchMock).toHaveBeenCalledWith('/ui/next/version.json', expect.anything());
  });

  it.each([
    ['Ctrl', { ctrlKey: true }],
    ['Cmd', { metaKey: true }],
    ['Shift', { shiftKey: true }],
    ['middle', { button: 1 }],
  ])('leaves a %s click to the browser', async (_case, init) => {
    stubVersionJson(Response.json({ version: '0.5.0-next.1' }));
    render(
      <MemoryRouter>
        <NextVersionLink currentVersion="0.4.0" nextBase="/ui/next/" />
      </MemoryRouter>,
    );
    const link = await screen.findByRole('link', { name: 'Next version' });
    expect(fireEvent.click(link, init)).toBe(true);
  });

  it.each([
    ['the next docs are not newer', Response.json({ version: '0.4.0-next.1' })],
    ['there are no next docs', new Response('Not found', { status: 404 })],
  ])('renders nothing when %s', async (_case, response) => {
    const fetchMock = stubVersionJson(response);
    const { container } = render(
      <MemoryRouter>
        <NextVersionLink currentVersion="0.4.0" nextBase="/ui/next/" />
      </MemoryRouter>,
    );
    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalled();
    });
    await Promise.resolve();
    expect(container).toBeEmptyDOMElement();
  });
});
