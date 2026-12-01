import { useState } from 'react';
import { Input } from '@ksojecki/purpose-ui/forms';
import { Tabs } from '@ksojecki/purpose-ui/navigation';

export default function TabsDisabled() {
  const [tab, setTab] = useState('profile');
  return (
    <Tabs
      items={[
        { id: 'profile', label: 'Profile', content: <Input label="Display name" /> },
        { id: 'notifications', label: 'Notifications', content: <p>Email me a weekly summary.</p> },
        { id: 'billing', label: 'Billing', content: null, disabled: true },
      ]}
      label="Settings"
      onValueChange={setTab}
      value={tab}
    />
  );
}
