import { DescriptionList } from '@ksojecki/purpose-ui/data';

export default function DescriptionListStacked() {
  return (
    <DescriptionList
      items={[
        { term: 'Timetables', description: 'GTFS feeds published by the operators.' },
        { term: 'Addresses', description: '© OpenStreetMap contributors, licensed under ODbL.' },
        { term: 'Basemap', description: 'Protomaps, built from OpenStreetMap data.' },
      ]}
      layout="stacked"
    />
  );
}
