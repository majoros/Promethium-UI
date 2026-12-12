import type {
  MRT_ColumnFiltersState,
  MRT_PaginationState,
  MRT_SortingState,
} from 'material-react-table'
import { useState } from 'react'

import { DEFAULT_PAGE_SIZE } from '@/config/ui'

interface UseTableStateOptions {
  initialGlobalFilter?: string
  initialPageSize?: number
  initialSorting?: MRT_SortingState
  initialColumnFilters?: MRT_ColumnFiltersState
}

// The server-side table state Material React Table needs: column filters, global
// filter, sorting and pagination. Pass the setters to the table and the values to
// usePaginatedQuery.

export function useTableState(options: UseTableStateOptions = {}) {
  const {
    initialGlobalFilter = '',
    initialPageSize = DEFAULT_PAGE_SIZE,
    initialSorting = [],
    initialColumnFilters = [],
  } = options

  const [columnFilters, setColumnFilters] = useState<MRT_ColumnFiltersState>(initialColumnFilters)
  const [globalFilter, setGlobalFilter] = useState(initialGlobalFilter)
  const [sorting, setSorting] = useState<MRT_SortingState>(initialSorting)
  const [pagination, setPagination] = useState<MRT_PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  })

  return {
    columnFilters,
    setColumnFilters,
    globalFilter,
    setGlobalFilter,
    sorting,
    setSorting,
    pagination,
    setPagination,
  }
}
