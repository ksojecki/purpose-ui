import { render as renderBare, type RenderOptions } from '@testing-library/react';
import { Fragment, type ReactNode } from 'react';
import { IconProvider } from '../icons';
import { tablerIcons } from '../tabler-icons';

/** Testing Library's `render` for specs of components that draw built-in icons. */
export function render(ui: ReactNode, options: RenderOptions = {}): ReturnType<typeof renderBare> {
  const Inner = options.wrapper ?? Fragment;

  return renderBare(ui, {
    ...options,
    wrapper: ({ children }) => (
      <IconProvider icons={tablerIcons}>
        <Inner>{children}</Inner>
      </IconProvider>
    ),
  });
}
