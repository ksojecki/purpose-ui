import { Pagination } from '@ksojecki/purpose-ui/navigation';
import { useState } from 'react';

export default function PaginationTranslated() {
  const [page, setPage] = useState(2);
  return (
    <Pagination
      label="Stronicowanie transakcji"
      nextLabel="Następna strona"
      onPageChange={setPage}
      page={page}
      pageCount={4}
      pageText={(current, count) => `Strona ${current} z ${count}`}
      previousLabel="Poprzednia strona"
      summary="38 transakcji"
    />
  );
}
