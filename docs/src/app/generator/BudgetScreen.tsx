import { Button } from '@ksojecki/purpose-ui/actions';
import { Table } from '@ksojecki/purpose-ui/data';
import { Badge, Progress } from '@ksojecki/purpose-ui/feedback';
import { Checkbox, Input, RadioGroup, Switch } from '@ksojecki/purpose-ui/forms';
import { Navbar } from '@ksojecki/purpose-ui/layout';
import { Link, Tabs } from '@ksojecki/purpose-ui/navigation';
import { Heading } from '@ksojecki/purpose-ui/typography';
import { useState } from 'react';
import { RoleLabel } from './RoleLabel';

const PAYMENTS = [
  { name: 'Rent', amount: '2 400 zł', status: 'Paid', purpose: 'success' },
  { name: 'Electricity', amount: '310 zł', status: 'Due soon', purpose: 'warning' },
  { name: 'Internet', amount: '89 zł', status: 'Overdue', purpose: 'error' },
  { name: 'Insurance', amount: '120 zł', status: 'Scheduled', purpose: 'info' },
] as const;

const TABS = [
  { id: 'month', label: 'This month', content: null },
  { id: 'year', label: 'This year', content: null },
];

/** One button per action purpose. */
function PurposeButtons() {
  return (
    <div className="flex flex-wrap gap-2">
      <RoleLabel token="primary">
        <Button purpose="save" type="button">
          Save
        </Button>
      </RoleLabel>
      <RoleLabel token="secondary-soft">
        <Button purpose="create" type="button">
          Add
        </Button>
      </RoleLabel>
      <RoleLabel token="neutral-soft">
        <Button purpose="edit" type="button">
          Edit
        </Button>
      </RoleLabel>
      <RoleLabel token="error-soft">
        <Button purpose="delete" type="button">
          Delete
        </Button>
      </RoleLabel>
      <Button purpose="cancel" type="button">
        Cancel
      </Button>
    </div>
  );
}

/** Checked controls, which take the accent role. */
function BudgetControls({ scheme }: { scheme: string }) {
  const [period, setPeriod] = useState('monthly');
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex flex-col gap-2">
        <RoleLabel token="accent">
          <Checkbox defaultChecked label="Remind me" />
        </RoleLabel>
        <RoleLabel token="accent">
          <Switch defaultChecked label="Autopay" />
        </RoleLabel>
      </div>
      <RadioGroup
        legend="Repeat"
        name={`${scheme}-preview-repeat`}
        onChange={setPeriod}
        options={[
          { value: 'monthly', label: 'Monthly' },
          { value: 'yearly', label: 'Yearly' },
        ]}
        orientation="horizontal"
        value={period}
      />
    </div>
  );
}

function PaymentsTable({ scheme }: { scheme: string }) {
  return (
    <Table label={`${scheme} preview payments`}>
      <thead>
        <tr>
          <th scope="col">Payment</th>
          <th scope="col">Amount</th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {PAYMENTS.map((payment) => (
          <tr key={payment.name}>
            <td>{payment.name}</td>
            <td>{payment.amount}</td>
            <td>
              <Badge purpose={payment.purpose}>{payment.status}</Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

/** A household budget page: buttons for every purpose, tabs, fields, checked controls and a table. */
export function BudgetScreen({ scheme }: { scheme: string }) {
  const [tab, setTab] = useState('month');
  return (
    <>
      {/* Inert: the sample bar is for looking at; its brand link would otherwise navigate the docs app and drop the share hash. */}
      <div inert>
        <RoleLabel block token="navbar-bg">
          <Navbar
            brandLabel="Household"
            brandTo="#"
            items={[
              { label: 'Overview', onClick: () => undefined },
              { label: 'Payments', onClick: () => undefined },
            ]}
          />
        </RoleLabel>
      </div>
      <div className="flex flex-col gap-4 p-4">
        <Heading level={3}>Payments</Heading>
        <PurposeButtons />
        <RoleLabel block token="secondary-ink">
          <Tabs
            items={TABS}
            label={`${scheme} preview period`}
            onValueChange={setTab}
            value={tab}
          />
        </RoleLabel>
        <Input label="Account name" placeholder="Household" />
        <BudgetControls scheme={scheme} />
        <RoleLabel token="accent">
          <Progress className="w-64" label="Budget used" value={62} />
        </RoleLabel>
        <PaymentsTable scheme={scheme} />
        <p className="text-sm">
          <RoleLabel token="primary-ink">
            {/* A sample link: following it would replace the shared theme in the URL hash. */}
            <Link onClick={(event) => event.preventDefault()} to="#">
              See all payments
            </Link>
          </RoleLabel>
        </p>
      </div>
    </>
  );
}
