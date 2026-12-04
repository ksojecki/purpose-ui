import { Amount } from '@ksojecki/purpose-ui/data';

export default function AmountBasic() {
  return (
    <ul className="flex flex-col gap-1" role="list">
      <li>
        Salary <Amount currency="PLN" locale="pl-PL" signed value={8200} />
      </li>
      <li>
        Rent <Amount currency="PLN" locale="pl-PL" signed value={-2400.5} />
      </li>
      <li>
        Transfer <Amount currency="PLN" locale="pl-PL" signed value={0} />
      </li>
      <li>
        Balance <Amount currency="EUR" locale="en-GB" value={1234.5} />
      </li>
    </ul>
  );
}
