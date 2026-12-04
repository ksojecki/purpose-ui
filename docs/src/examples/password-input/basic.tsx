import { PasswordInput } from '@ksojecki/purpose-ui/forms';

export default function PasswordInputBasic() {
  return (
    <div className="max-w-xs">
      <PasswordInput autoComplete="current-password" label="Password" />
    </div>
  );
}
