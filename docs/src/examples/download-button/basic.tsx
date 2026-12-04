import { DownloadButton } from '@ksojecki/purpose-ui/actions';

const REPORT_HREF = 'data:text/csv;charset=utf-8,name%2Camount%0ARent%2C900%0A';

function buildCsv() {
  return Promise.resolve(new Blob(['name,amount\nRent,900\n'], { type: 'text/csv' }));
}

export default function DownloadButtonBasic() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DownloadButton filename="report.csv" href={REPORT_HREF} label="Download report" />
      <DownloadButton filename="budget.csv" getFile={buildCsv} label="Download budget" />
    </div>
  );
}
