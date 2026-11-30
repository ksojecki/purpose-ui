import { Avatar } from '@ksojecki/purpose-ui/data';
import portrait from './portrait.svg?url';

export default function AvatarFallbacks() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name="Maya Chen" size="lg" src={portrait} />
      <Avatar name="Kamil Sojecki" size="lg" />
      <Avatar name="" size="lg" />
    </div>
  );
}
