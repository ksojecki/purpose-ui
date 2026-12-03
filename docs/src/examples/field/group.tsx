import { Field, Radio } from '@ksojecki/purpose-ui/forms';

export default function FieldGroup() {
  return (
    <Field hint="You can change it later." label="Plan">
      <Radio defaultChecked label="Free" name="plan" value="free" />
      <Radio label="Team" name="plan" value="team" />
      <Radio label="Business" name="plan" value="business" />
    </Field>
  );
}
