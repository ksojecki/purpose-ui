import { PrintButton } from '@ksojecki/purpose-ui/actions';

function loadAllSteps() {
  return new Promise<void>((resolve) => setTimeout(resolve, 800));
}

export default function PrintButtonPrepare() {
  return <PrintButton onBeforePrint={loadAllSteps} />;
}
