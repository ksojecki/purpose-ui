import { IconButton, type IconButtonProps } from './IconButton';
import { TbPencil, TbPlus, TbTrash } from '../icons';

type IconActionButtonProps = Omit<IconButtonProps, 'icon' | 'purpose'>;

/**
 * Icon button with a pencil, for editing an item. Styled by the `edit` purpose: soft neutral.
 *
 * @deprecated Use `<IconButton purpose="edit" label="..." />`, which shows the same icon. A later release removes `EditButton`.
 *
 * @example
 * ```tsx
 * <EditButton label="Edit invoice" onClick={() => edit(invoice.id)} />
 * ```
 *
 * @intent edit
 */
export function EditButton(props: IconActionButtonProps) {
  return <IconButton {...props} icon={<TbPencil />} purpose="edit" />;
}

/**
 * Icon button with a trash can, for deleting an item. Styled by the `delete` purpose: soft error.
 *
 * @deprecated Use `<IconButton purpose="delete" label="..." />`, which shows the same icon. A later release removes `DeleteButton`.
 *
 * @example
 * ```tsx
 * <DeleteButton label="Delete invoice" onClick={() => remove(invoice.id)} />
 * ```
 *
 * @intent delete
 */
export function DeleteButton(props: IconActionButtonProps) {
  return <IconButton {...props} icon={<TbTrash />} purpose="delete" />;
}

/**
 * Icon button with a plus, for creating an item. Styled by the `create` purpose: soft secondary.
 *
 * @deprecated Use `<IconButton purpose="create" label="..." />`, which shows the same icon. A later release removes `NewButton`.
 *
 * @example
 * ```tsx
 * <NewButton label="New invoice" onClick={create} />
 * ```
 *
 * @intent new, create, add
 */
export function NewButton(props: IconActionButtonProps) {
  return <IconButton {...props} icon={<TbPlus />} purpose="create" />;
}
