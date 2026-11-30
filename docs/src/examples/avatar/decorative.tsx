import { Avatar } from '@ksojecki/purpose-ui/data';

export default function DecorativeAvatar() {
  return (
    <div className="flex items-center gap-3">
      <Avatar decorative name="Sam Taylor" />
      <span>Sam Taylor</span>
    </div>
  );
}
