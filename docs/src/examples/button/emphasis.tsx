import { Button } from '@ksojecki/purpose-ui/actions';

export default function ButtonEmphasis() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button emphasis="high" purpose="create">
          Create (high)
        </Button>
        <Button emphasis="normal" purpose="create">
          Create (normal)
        </Button>
        <Button emphasis="low" purpose="create">
          Create (low)
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button emphasis="high" purpose="delete">
          Delete (high)
        </Button>
        <Button emphasis="normal" purpose="delete">
          Delete (normal)
        </Button>
        <Button emphasis="low" purpose="delete">
          Delete (low)
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button emphasis="high" purpose="save">
          Save (high)
        </Button>
        <Button emphasis="normal" purpose="save">
          Save (normal)
        </Button>
        <Button emphasis="low" purpose="save">
          Save (low)
        </Button>
      </div>
    </div>
  );
}
