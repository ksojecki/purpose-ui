import { TbHome, TbMap, TbSettings } from '@ksojecki/purpose-ui/icons';
import { Dock } from '@ksojecki/purpose-ui/navigation';

export default function DockBasic() {
  return (
    <div className="relative h-32 overflow-hidden rounded-box border border-base-300">
      <Dock
        className="absolute"
        items={[
          { icon: <TbHome />, label: 'Home', to: '.', end: true },
          { icon: <TbMap />, label: 'Map', to: 'map' },
          { icon: <TbSettings />, label: 'Settings', to: 'settings' },
        ]}
        label="Main"
      />
    </div>
  );
}
