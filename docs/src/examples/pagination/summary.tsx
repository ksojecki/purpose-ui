import { Pagination } from '@ksojecki/purpose-ui/navigation';
import { useState } from 'react';

export default function PaginationSummary() {
  const [page, setPage] = useState(1);
  return (
    <div className="flex flex-col gap-4">
      <Pagination onPageChange={setPage} page={page} pageCount={3} summary="57 records" />
      <Pagination onPageChange={setPage} page={1} pageCount={1} summary="12 records" />
    </div>
  );
}
