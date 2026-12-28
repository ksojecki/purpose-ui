import '@testing-library/jest-dom/vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { render } from '../internal/renderWithIcons';
import { Avatar, type AvatarSize } from './Avatar';

const name = 'Kamil Sojecki';

describe('Avatar', () => {
  it('shows a round, cropped photo only once it has loaded', () => {
    render(<Avatar name={name} src="/portrait.jpg" />);

    const avatar = screen.getByRole('img', { name });
    const photo = within(avatar).getByAltText('');
    expect(avatar).toHaveClass('rounded-full', 'overflow-hidden');
    expect(photo).toHaveClass('object-cover');
    expect(photo).not.toBeVisible();
    expect(within(avatar).getByText('KS')).toBeVisible();

    fireEvent.load(photo);
    expect(photo).toBeVisible();
    expect(within(avatar).queryByText('KS')).not.toBeInTheDocument();
    expect(screen.getAllByRole('img')).toEqual([avatar]);
  });

  it('shows an already-loaded photo without waiting for a load event', () => {
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    const naturalWidth = vi
      .spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get')
      .mockReturnValue(96);

    try {
      render(<Avatar name={name} src="/cached.jpg" />);
      expect(screen.getByAltText('')).toBeVisible();
      expect(screen.queryByText('KS')).not.toBeInTheDocument();
    } finally {
      complete.mockRestore();
      naturalWidth.mockRestore();
    }
  });

  it('removes a broken image and tries a new source', () => {
    const { rerender } = render(<Avatar name={name} src="/missing.jpg" />);

    fireEvent.error(screen.getByAltText(''));
    expect(screen.queryByAltText('')).not.toBeInTheDocument();
    expect(screen.getByText('KS')).toBeVisible();

    rerender(<Avatar name={name} src="/new.jpg" />);
    const photo = screen.getByAltText('');
    expect(photo).toHaveAttribute('src', '/new.jpg');
    expect(photo).not.toBeVisible();
    fireEvent.load(photo);
    expect(photo).toBeVisible();
    expect(screen.queryByText('KS')).not.toBeInTheDocument();
  });

  it.each([
    [name, 'KS'],
    ['kamil', 'K'],
    ['Anna Maria Nowak', 'AN'],
    ['ßara Głowacka', 'ßG'],
  ])('shows the initials for %j without a photo', (label, letters) => {
    render(<Avatar name={label} />);

    const avatar = screen.getByRole('img', { name: label });
    const fallback = within(avatar).getByText(letters);
    expect(screen.getAllByRole('img')).toEqual([avatar]);
    expect(fallback).toHaveAttribute('aria-hidden', 'true');
    expect(fallback.style.backgroundColor).toMatch(
      /^var\(--chart-[1-6], var\(--color-neutral\)\)$/,
    );
    const slot = /--chart-(\d)/.exec(fallback.style.backgroundColor)?.[1];
    expect(fallback.style.color).toBe(`var(--chart-${slot}-content, var(--color-neutral-content))`);
  });

  it('gives the same name the same chart colour', () => {
    render(
      <>
        <Avatar name="Anna Nowak" />
        <Avatar name="Anna Nowak" />
      </>,
    );
    const [first, second] = screen.getAllByText('AN');
    expect(first.style.backgroundColor).toBe(second.style.backgroundColor);
  });

  it.each<[AvatarSize | undefined, string, string]>([
    ['xs', 'size-6', 'text-xs'],
    ['sm', 'size-8', 'text-sm'],
    [undefined, 'size-10', 'text-base'],
    ['md', 'size-10', 'text-base'],
    ['lg', 'size-16', 'text-2xl'],
    ['xl', 'size-24', 'text-4xl'],
  ])('scales the frame and text at size %s', (size, frame, text) => {
    render(<Avatar className="custom-avatar" name={name} size={size} />);

    expect(screen.getByRole('img', { name })).toHaveClass(frame, text, 'custom-avatar');
  });

  it.each(['', '  '])('shows a hidden person icon for a blank name %j', (blank) => {
    const { container } = render(<Avatar name={blank} />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('svg')).toBeVisible();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows a person icon but preserves a non-blank name without letters', () => {
    render(<Avatar name="42" />);

    const avatar = screen.getByRole('img', { name: '42' });
    expect(avatar.querySelector('svg')).toHaveClass('size-3/5');
  });

  it('hides a decorative avatar without hiding the accompanying name', () => {
    render(
      <div>
        <Avatar decorative name={name} />
        <span>{name}</span>
      </div>,
    );

    expect(screen.getByText(name)).toBeVisible();
    expect(screen.getByText('KS').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('cannot take focus', () => {
    render(<Avatar name={name} />);

    const avatar = screen.getByRole('img', { name });
    avatar.focus();
    expect(avatar).not.toHaveAttribute('tabindex');
    expect(avatar).not.toHaveFocus();
  });
});
