import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface DocsDrawerValue {
  /** Whether the sidebar drawer is open below `lg`. */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Whether the routed page renders the sidebar, so the header offers a button for it. */
  hasSidebar: boolean;
  setHasSidebar: (hasSidebar: boolean) => void;
}

const DocsDrawerContext = createContext<DocsDrawerValue>({
  hasSidebar: false,
  open: false,
  setHasSidebar() {},
  setOpen() {},
});

/** Shares the sidebar drawer state between the header button and the sidebar. */
export function DocsDrawerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [hasSidebar, setHasSidebar] = useState(false);
  const value = useMemo(() => ({ hasSidebar, open, setHasSidebar, setOpen }), [hasSidebar, open]);
  return <DocsDrawerContext value={value}>{children}</DocsDrawerContext>;
}

export function useDocsDrawer(): DocsDrawerValue {
  return useContext(DocsDrawerContext);
}
