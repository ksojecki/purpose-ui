import { createContext, useContext, type ComponentType } from 'react';

/** Names of the icons the components draw. Each describes a shape, not a use. */
export type IconName =
  | 'alertCircle'
  | 'alertTriangle'
  | 'arrowDown'
  | 'arrowDownRight'
  | 'arrowLeft'
  | 'arrowRight'
  | 'arrowUp'
  | 'arrowUpRight'
  | 'bold'
  | 'check'
  | 'checkCircle'
  | 'chevronDown'
  | 'chevronLeft'
  | 'chevronRight'
  | 'close'
  | 'code'
  | 'codeBlock'
  | 'copy'
  | 'dashedCircle'
  | 'dots'
  | 'download'
  | 'exportFile'
  | 'externalLink'
  | 'eye'
  | 'eyeOff'
  | 'file'
  | 'heading'
  | 'infoCircle'
  | 'italic'
  | 'link'
  | 'list'
  | 'listNumbers'
  | 'menu'
  | 'minus'
  | 'pencil'
  | 'plus'
  | 'quote'
  | 'refresh'
  | 'save'
  | 'search'
  | 'sort'
  | 'trash'
  | 'upload'
  | 'user';

/** A component that draws one icon as an SVG and applies these props to it. */
export type IconComponent = ComponentType<{
  className?: string;
  width?: number | string;
  height?: number | string;
  'aria-hidden'?: boolean | 'true' | 'false';
}>;

/** One component for every icon name. */
export type IconSet = Record<IconName, IconComponent>;

export const IconSetContext = createContext<IconSet | null>(null);

/** An icon from the app's set, at the size of the surrounding text unless `className` sizes it. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  const icons = useContext(IconSetContext);

  if (icons === null) {
    throw new Error(
      `No icon set for "${name}". Wrap the app in PurposeUIProvider from @ksojecki/purpose-ui/provider, ` +
        'for example with tablerIcons from @ksojecki/purpose-ui/tabler-icons.',
    );
  }

  const Shape = icons[name];

  return <Shape aria-hidden="true" className={className} height="1em" width="1em" />;
}
