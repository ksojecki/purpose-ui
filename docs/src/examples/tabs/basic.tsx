import { useState } from 'react';
import { Tabs } from '@ksojecki/purpose-ui/navigation';

export default function TabsBasic() {
  const [tab, setTab] = useState('summary');
  return (
    <Tabs
      items={[
        { id: 'summary', label: 'Summary', content: <p>Spending is 12% lower than last month.</p> },
        { id: 'categories', label: 'Categories', content: <p>Groceries, transport and bills.</p> },
        { id: 'accounts', label: 'Accounts', content: <p>Main account and savings.</p> },
      ]}
      label="Report"
      onValueChange={setTab}
      value={tab}
    />
  );
}
