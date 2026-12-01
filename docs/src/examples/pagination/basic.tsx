import { Pagination } from '@ksojecki/purpose-ui/navigation';
import { useState } from 'react';

export default function PaginationBasic() {
  const [page, setPage] = useState(1);
  return <Pagination onPageChange={setPage} page={page} pageCount={8} />;
}
