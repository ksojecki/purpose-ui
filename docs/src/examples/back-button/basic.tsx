import { BackButton } from '@ksojecki/purpose-ui/actions';

export default function BackButtonBasic() {
  return <BackButton onNoHistory={() => window.alert('Nothing to go back to')} />;
}
