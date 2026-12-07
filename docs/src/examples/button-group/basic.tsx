import { Button, ButtonGroup } from '@ksojecki/purpose-ui/actions';

export default function ButtonGroupBasic() {
  return (
    <ButtonGroup label="Date range">
      <Button emphasis="high" purpose="utility">
        Day
      </Button>
      <Button emphasis="high" purpose="utility">
        Week
      </Button>
      <Button emphasis="high" purpose="utility">
        Month
      </Button>
    </ButtonGroup>
  );
}
