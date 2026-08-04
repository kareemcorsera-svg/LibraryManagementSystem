import { useState } from 'react';
import { PAGE_SIZE } from '@/constants';

export function usePagination(pageSize = PAGE_SIZE) {
  const [page, setPage]   = useState(1);
  const [total, setTotal] = useState(0);

  const totalPages = Math.ceil(total / pageSize);
  const hasNext    = page < totalPages;
  const hasPrev    = page > 1;

  return {
    page, setPage,
    total, setTotal,
    pageSize,
    totalPages,
    hasNext,
    hasPrev,
    nextPage: () => hasNext && setPage((p) => p + 1),
    prevPage: () => hasPrev && setPage((p) => p - 1),
    reset:    () => setPage(1),
  };
}
