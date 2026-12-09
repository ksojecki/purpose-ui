import { Button, usePrint } from '@ksojecki/purpose-ui/actions';
import { PageActions, PageHeader } from '@ksojecki/purpose-ui/layout';
import { TbPrinter } from '@ksojecki/purpose-ui/icons';

export default function PageActionsBasic() {
  const print = usePrint();

  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-md resize-x overflow-auto border border-dashed border-base-300 p-2">
        <PageHeader
          actions={
            <PageActions>
              <Button purpose="save">Save</Button>
              <Button
                icon={<TbPrinter />}
                isLoading={print.isPending}
                onClick={() => void print.run()}
                purpose="utility"
              >
                Print
              </Button>
              <Button purpose="utility">Duplicate</Button>
              <Button purpose="delete">Delete</Button>
            </PageActions>
          }
          appearance="plain"
          title="Lemon tart"
        />
      </div>
      <p className="text-sm text-base-content/70">
        Drag the corner of the box to make it narrower.
      </p>
    </div>
  );
}
