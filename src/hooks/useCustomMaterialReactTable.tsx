import type { MRT_RowData, MRT_TableOptions } from 'material-react-table'
import { useMaterialReactTable } from 'material-react-table'

import { TABLE_PAGE_SIZES } from '@/config/ui'

// Material React Table with the Promethium defaults: server-side pagination, sorting
// and filtering, compact density, outlined paper, and quiet loading indicators.
// Pass only what differs per table.

export function useCustomMaterialReactTable<TData extends MRT_RowData>(
  options: MRT_TableOptions<TData>
) {
  const { initialState, state, ...restOptions } = options

  return useMaterialReactTable<TData>({
    // Server-side data handling
    manualFiltering: true,
    manualPagination: true,
    manualSorting: true,

    muiSkeletonProps: {
      animation: 'wave',
      ...options.muiSkeletonProps,
    },

    initialState: {
      showColumnFilters: false,
      showGlobalFilter: true,
      density: 'compact',
      ...initialState,
    },

    state: {
      showProgressBars: false,
      showAlertBanner: false,
      ...state,
    },

    // apiFetch already reports errors in a snackbar
    muiToolbarAlertBannerProps: undefined,
    positionToolbarAlertBanner: 'none',

    muiPaginationProps: {
      rowsPerPageOptions: TABLE_PAGE_SIZES,
      ...options.muiPaginationProps,
    },

    muiTopToolbarProps: {
      sx: { p: 1, borderBottom: '1px solid', borderColor: 'divider' },
      ...options.muiTopToolbarProps,
    },
    muiTableHeadProps: {
      sx: { '& tr': { boxShadow: 'none' } },
      ...options.muiTableHeadProps,
    },

    muiFilterTextFieldProps: {
      size: 'small',
      sx: { 'fontSize': '0.75rem', '& .MuiInputBase-input': { fontSize: '0.75rem' } },
      ...options.muiFilterTextFieldProps,
    },
    muiFilterDatePickerProps: {
      slotProps: {
        textField: { size: 'small', sx: { '& .MuiInputBase-input': { fontSize: '0.75rem' } } },
      },
      ...options.muiFilterDatePickerProps,
    },
    muiSearchTextFieldProps: {
      inputProps: { 'data-testid': 'table-input-search' },
      ...options.muiSearchTextFieldProps,
    },

    muiTableBodyCellProps: (cellProps) => {
      const { density } = cellProps.table.getState()
      // Display columns (actions) get no vertical padding from MRT in compact mode;
      // the data cells decide the row height.
      const isDataColumn = cellProps.column.columnDef.columnDefType !== 'display'
      const custom =
        typeof options.muiTableBodyCellProps === 'function'
          ? options.muiTableBodyCellProps(cellProps)
          : options.muiTableBodyCellProps

      return {
        sx: {
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: 300,
          ...(density === 'compact' && isDataColumn && { py: '8.5px' }),
        },
        ...custom,
      }
    },

    muiTablePaperProps: {
      variant: 'outlined',
      elevation: 0,
      ...options.muiTablePaperProps,
    },
    muiTableContainerProps: {
      ...options.muiTableContainerProps,
      ...({ 'data-testid': 'table-container' } as Record<string, string>),
    },

    ...restOptions,
  })
}
