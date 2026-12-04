import { LoadingState } from '@ksojecki/purpose-ui/feedback';

export default function LoadingStateBasic() {
  return (
    <div className="flex flex-col gap-4">
      <LoadingState label="Loading accounts" />
      <LoadingState appearance="skeleton" label="Loading transactions" />
    </div>
  );
}
