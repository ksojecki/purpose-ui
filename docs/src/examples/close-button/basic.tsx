import { CloseButton } from '@ksojecki/purpose-ui/actions';

export default function CloseButtonBasic() {
  return <CloseButton onClick={() => window.alert('Closed')} />;
}
