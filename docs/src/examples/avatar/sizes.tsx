import { Avatar } from '@ksojecki/purpose-ui/data';

export default function AvatarSizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Avatar name="Anna Nowak" size="xs" />
      <Avatar name="Anna Nowak" size="sm" />
      <Avatar name="Anna Nowak" />
      <Avatar name="Anna Nowak" size="lg" />
      <Avatar name="Anna Nowak" size="xl" />
    </div>
  );
}
