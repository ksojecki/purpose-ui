import { TbCloudOff } from '@ksojecki/purpose-ui/icons';
import { Alert } from '@ksojecki/purpose-ui/feedback';

export default function AlertIcon() {
  return (
    <div className="flex flex-col gap-3">
      <Alert icon={<TbCloudOff />} purpose="warning">
        You are offline. Changes are saved on this device.
      </Alert>
      <Alert announce={false} icon={false} purpose="info">
        Prices include VAT.
      </Alert>
    </div>
  );
}
