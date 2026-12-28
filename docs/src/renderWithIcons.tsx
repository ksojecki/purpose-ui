import { IconProvider } from '@ksojecki/purpose-ui/icons';
import { tablerIcons } from '@ksojecki/purpose-ui/tabler-icons';
import { render as renderBare } from '@testing-library/react';
import type { ReactNode } from 'react';

function Icons({ children }: { children: ReactNode }) {
  return <IconProvider icons={tablerIcons}>{children}</IconProvider>;
}

/** Testing Library's `render` with the icon set the docs app mounts in its entries. */
export function render(ui: ReactNode): ReturnType<typeof renderBare> {
  return renderBare(ui, { wrapper: Icons });
}
