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
import { useCustomerOptions } from '@/pages/customers/hooks'
import type { TankProps } from '@/pages/tanks/types'
import { customerDisplayName } from '@/utils/formatting'

import CreateTankDialog from '../dialogs/Create'
import ViewTankDialog from '../dialogs/View'
import { getTanksColumns } from './Columns'

const DELETE_MESSAGE =
  'Tanks with delivery orders cannot be deleted; disable them instead so they no longer receive deliveries.'

export default function TankTable() {
  const { enqueueSnackbar } = useSnackbar()

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [manageDialogOpen, setManageDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [manageAction, setManageAction] = useState<'create' | 'edit'>('create')
  const [currentRow, setCurrentRow] = useState<MRT_Row<TankProps>>()

  const {
    columnFilters,
    setColumnFilters,
    globalFilter,
    setGlobalFilter,
    sorting,
    setSorting,
    pagination,
    setPagination,
  } = useTableState({ initialSorting: [{ id: 'label', desc: false }] })

  const { customers, byPid: customersByPid, refetch: refetchCustomers } = useCustomerOptions()

  const {
    data: result,
    isLoading,
    refetch,
  } = usePaginatedQuery<TankProps>({
    path: API_ENDPOINTS.tanks.list,
    queryKeyPrefix: 'TANKS_TABLE',
    object: OBJECT_LABELS.TANK,
    columnFilters,
    globalFilter,
    pagination,
    sorting,
    snackbar: enqueueSnackbar,
  })
  const rows = result?.data ?? []

  const refetchAll = async () => {
    await Promise.all([refetch(), refetchCustomers()])
  }

  const { mutate: deleteTank, isPending: isDeleting } = useDeleteRow({
    path: API_ENDPOINTS.tanks.one,
    object: OBJECT_LABELS.TANK,
    snackbar: enqueueSnackbar,
    onSuccess: async () => {
      await refetchAll()
      setDeleteDialogOpen(false)
      setCurrentRow(undefined)
    },
  })

  const columns = useMemo(
    () => getTanksColumns(customersByPid, customers),
    [customersByPid, customers]
  )

  const currentCustomer = currentRow
    ? customersByPid.get(currentRow.original.customer_pid)
    : undefined

  const openEdit = (row: MRT_Row<TankProps>) => {
    setCurrentRow(row)
    setManageAction('edit')
    setViewDialogOpen(false)
    setManageDialogOpen(true)
  }

  const table = useCustomMaterialReactTable<TankProps>({
    columns,
    data: rows,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    renderTopToolbarCustomActions: ({ table }) =>
      Toolbar<TankProps>({
        table,
        refetch: refetchAll,
        objectName: OBJECT_LABELS.TANK,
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

  const deleteName = currentRow
    ? `${currentRow.original.label}${currentCustomer ? ` (${customerDisplayName(currentCustomer)})` : ''}`
    : undefined

  return (
    <>
      <DeleteDialog
        open={deleteDialogOpen}
        title='Delete Tank?'
        objectName={deleteName}
        message={DELETE_MESSAGE}
        isDeleting={isDeleting}
        onConfirm={() => {
          if (currentRow) deleteTank({ pid: currentRow.original.pid })
        }}
        onCancel={() => setDeleteDialogOpen(false)}
      />
      <CreateTankDialog
        action={manageAction}
        currentRecord={manageAction === 'edit' ? currentRow : undefined}
        currentCustomer={manageAction === 'edit' ? currentCustomer : undefined}
        open={manageDialogOpen}
        onClose={() => {
          setManageDialogOpen(false)
          setCurrentRow(undefined)
        }}
        onSuccess={refetchAll}
      />
      {currentRow ? (
        <ViewTankDialog
          tank={currentRow}
          customer={currentCustomer}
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
