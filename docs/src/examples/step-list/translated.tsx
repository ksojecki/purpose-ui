import { StepList } from '@ksojecki/purpose-ui/feedback';

export default function StepListTranslated() {
  return (
    <StepList
      className="max-w-md"
      items={[
        { label: 'Konto główne', status: 'done', detail: '120 wierszy' },
        { label: 'Oszczędności', status: 'active' },
        { label: 'Karta', status: 'pending' },
      ]}
      label="Kroki importu"
      labels={{ pending: 'Oczekuje', active: 'W toku', done: 'Gotowe', failed: 'Błąd' }}
    />
  );
}
