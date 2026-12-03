import { createContext, useContext, type ReactNode } from 'react';

/** Whether the preview labels each coloured element with its token. */
export const ShowRolesContext = createContext(false);

/**
 * Wraps a preview element and, while Show roles is on, prints the token that paints it above it.
 * The label is hidden from screen readers; it repeats what sighted readers can already compare.
 * `block` keeps a full-width element, such as the navbar, at full width.
 */
export function RoleLabel({
  block = false,
  children,
  token,
}: {
  block?: boolean;
  children: ReactNode;
  token: string;
}) {
  const show = useContext(ShowRolesContext);
  if (!show) {
    return children;
  }
  return (
    <span className={block ? 'flex flex-col gap-0.5' : 'inline-flex flex-col gap-0.5'}>
      <span
        aria-hidden="true"
        className="self-start rounded-sm bg-base-content px-1 font-mono text-[0.625rem] leading-4 whitespace-nowrap text-base-100"
        data-role-label={token}
      >
        {token}
      </span>
      {children}
    </span>
  );
}
