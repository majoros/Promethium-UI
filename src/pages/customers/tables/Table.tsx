import type { MRT_Row } from 'material-react-table'
import { MaterialReactTable } from 'material-react-table'
import { useSnackbar } from 'notistack'
import { useMemo, useState } from 'react'

import DeleteDialog from '@/components/dialogs/DeleteDialog'
import { RowActions } from '@/components/table/RowActions'
import { Toolbar } from '@/components/table/Toolbar'
import { API_ENDPOINTS } from '@/config/api'
import { OBJECT_LABELS } from '@/config/constants'
import { useCustomMaterialReactTable } from '@/hooks/useCustomMaterialReactTable'
import { useDeleteRow, usePaginatedQuery } from '@/hooks/useTableActions'
import { useTableState } from '@/hooks/useTableState'
import type { CustomerProps } from '@/pages/customers/types'
import { customerDisplayName } from '@/utils/formatting'

import CreateCustomerDialog from '../dialogs/Create'
import ViewCustomerDialog from '../dialogs/View'
import { getCustomersColumns } from './Columns'

const DELETE_MESSAGE =
  'The customer and all of their tanks are deleted. Customers with delivery orders or invoices cannot be deleted; disable them instead.'

export default function CustomerTable() {
  const { enqueueSnackbar } = useSnackbar()

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [manageDialogOpen, setManageDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [manageAction, setManageAction] = useState<'create' | 'edit'>('create')
  const [currentRow, setCurrentRow] = useState<MRT_Row<CustomerProps>>()

  const {
    columnFilters,
    setColumnFilters,
    globalFilter,
    setGlobalFilter,
    sorting,
    setSorting,
    pagination,
    setPagination,
  } = useTableState({ initialSorting: [{ id: 'last_name', desc: false }] })

  const {
    data: result,
    isLoading,
    refetch,
  } = usePaginatedQuery<CustomerProps>({
    path: API_ENDPOINTS.customers.list,
    queryKeyPrefix: 'CUSTOMERS_TABLE',
    object: OBJECT_LABELS.CUSTOMER,
    columnFilters,
    globalFilter,
    pagination,
    sorting,
    snackbar: enqueueSnackbar,
  })
  const rows = result?.data ?? []

  // mutate, not mutateAsync: apiFetch already shows the error toast, and nothing awaits the
  // confirm click. A refused delete (customer has orders) leaves the dialog open to cancel.
  const { mutate: deleteCustomer, isPending: isDeleting } = useDeleteRow({
    path: API_ENDPOINTS.customers.one,
    object: OBJECT_LABELS.CUSTOMER,
    snackbar: enqueueSnackbar,
    onSuccess: async () => {
      await refetch()
      setDeleteDialogOpen(false)
      setCurrentRow(undefined)
    },
  })

  const columns = useMemo(() => getCustomersColumns(), [])

  const openEdit = (row: MRT_Row<CustomerProps>) => {
    setCurrentRow(row)
    setManageAction('edit')
    setViewDialogOpen(false)
    setManageDialogOpen(true)
  }

  const table = useCustomMaterialReactTable<CustomerProps>({
    columns,
    data: rows,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    renderTopToolbarCustomActions: ({ table }) =>
      Toolbar<CustomerProps>({
        table,
        refetch,
        objectName: OBJECT_LABELS.CUSTOMER,
        onCreate: () => {
          setManageAction('create')
          setCurrentRow(undefined)
          setManageDialogOpen(true)
        },
      }),
    enableRowActions: true,
    renderRowActions: ({ row }) => (
      <RowActions
        row={row}
        onView={(row) => {
          setCurrentRow(row)
          setViewDialogOpen(true)
        }}
        onEdit={openEdit}
        onDelete={(row) => {
          setCurrentRow(row)
          setDeleteDialogOpen(true)
        }}
      />
    ),
    rowCount: result?.meta?.total_row_count ?? 0,
    state: {
      columnFilters,
      globalFilter,
      isLoading,
      isSaving: isDeleting,
      pagination,
      sorting,
    },
  })

  return (
    <>
      <DeleteDialog
        open={deleteDialogOpen}
        title='Delete Customer?'
        objectName={currentRow ? customerDisplayName(currentRow.original) : undefined}
        message={DELETE_MESSAGE}
        isDeleting={isDeleting}
        onConfirm={() => {
          if (currentRow) deleteCustomer({ pid: currentRow.original.pid })
        }}
        onCancel={() => setDeleteDialogOpen(false)}
      />
      <CreateCustomerDialog
        action={manageAction}
        currentRecord={manageAction === 'edit' ? currentRow : undefined}
        open={manageDialogOpen}
        onClose={() => {
          setManageDialogOpen(false)
          setCurrentRow(undefined)
        }}
        onSuccess={async () => {
          await refetch()
        }}
      />
      {currentRow ? (
        <ViewCustomerDialog
          customer={currentRow}
          open={viewDialogOpen}
          onClose={() => {
            setViewDialogOpen(false)
            setCurrentRow(undefined)
          }}
          onEdit={openEdit}
        />
      ) : null}
      <MaterialReactTable table={table} />
    </>
  )
}
