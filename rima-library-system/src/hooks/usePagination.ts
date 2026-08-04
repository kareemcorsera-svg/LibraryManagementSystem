import { useState, useMemo } from 'react'
import { PAGE_SIZE } from '@/constants'

export function usePagination<T>(items: T[], pageSize = PAGE_SIZE) {
  const [page, setPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))

  const paged = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize]
  )

  function reset() { setPage(1) }

  return { page, setPage, totalPages, paged, total: items.length, pageSize, reset }
}
