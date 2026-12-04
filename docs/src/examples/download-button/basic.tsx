import { DownloadButton } from '@ksojecki/purpose-ui/actions';

function buildCsv() {
  return Promise.resolve(new Blob(['name,amount\nRent,900\n'], { type: 'text/csv' }));
}

export default function DownloadButtonBasic() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DownloadButton filename="report.csv" href="/report.csv" label="Download report" />
      <DownloadButton filename="budget.csv" getFile={buildCsv} label="Download budget" />
    </div>
  );
}
