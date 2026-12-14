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
import type { TruckProps } from '@/pages/trucks/types'

import CreateTruckDialog from '../dialogs/Create'
import ViewTruckDialog from '../dialogs/View'
import { truckDescription } from '../fields'
import { getTrucksColumns } from './Columns'

// The fleet. Deleting a truck clears it from past orders' history, so the delete
// dialog steers toward taking it out of service instead.

type TruckDialog = 'view' | 'manage' | 'delete'

const DELETE_MESSAGE =
  'Past deliveries made with this truck will no longer show which truck was used. If the truck is only out of service, disable it instead.'

export default function TruckTable() {
  const { enqueueSnackbar } = useSnackbar()

  const [openDialog, setOpenDialog] = useState<TruckDialog | null>(null)
  const [manageAction, setManageAction] = useState<'create' | 'edit'>('create')
  const [currentRow, setCurrentRow] = useState<MRT_Row<TruckProps>>()

  const {
    columnFilters,
    setColumnFilters,
    globalFilter,
    setGlobalFilter,
    sorting,
    setSorting,
    pagination,
    setPagination,
  } = useTableState({ initialSorting: [{ id: 'truck_number', desc: false }] })

  const {
    data: result,
    isLoading,
    refetch,
  } = usePaginatedQuery<TruckProps>({
    path: API_ENDPOINTS.trucks.list,
    queryKeyPrefix: 'TRUCKS_TABLE',
    object: OBJECT_LABELS.TRUCK,
    columnFilters,
    globalFilter,
    pagination,
    sorting,
    snackbar: enqueueSnackbar,
  })
  const rows = result?.data ?? []

  const closeDialog = () => {
    setOpenDialog(null)
    setCurrentRow(undefined)
  }

  const { mutate: deleteTruck, isPending: isDeleting } = useDeleteRow({
    path: API_ENDPOINTS.trucks.one,
    object: OBJECT_LABELS.TRUCK,
    snackbar: enqueueSnackbar,
    onSuccess: async () => {
      await refetch()
      closeDialog()
    },
  })

  const columns = useMemo(() => getTrucksColumns(), [])

  const open = (dialog: TruckDialog, row: MRT_Row<TruckProps>) => {
    setCurrentRow(row)
    setOpenDialog(dialog)
  }

  const openEdit = (row: MRT_Row<TruckProps>) => {
    setManageAction('edit')
    open('manage', row)
  }

  const table = useCustomMaterialReactTable<TruckProps>({
    columns,
    data: rows,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    initialState: { columnVisibility: { notes: false } },
    renderTopToolbarCustomActions: ({ table }) =>
      Toolbar<TruckProps>({
        table,
        refetch,
        objectName: OBJECT_LABELS.TRUCK,
        onCreate: () => {
          setManageAction('create')
          setCurrentRow(undefined)
          setOpenDialog('manage')
        },
      }),
    enableRowActions: true,
    renderRowActions: ({ row }) => (
      <RowActions
        row={row}
        onView={(row) => open('view', row)}
        onEdit={openEdit}
        onDelete={(row) => open('delete', row)}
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

  const current = currentRow?.original
  const deleteName = current
    ? `Truck ${current.truck_number}${truckDescription(current) ? ` (${truckDescription(current)})` : ''}`
    : undefined

  return (
    <>
      <DeleteDialog
        open={openDialog === 'delete'}
        title='Delete Truck?'
        objectName={deleteName}
        message={DELETE_MESSAGE}
        isDeleting={isDeleting}
        onConfirm={() => {
          if (current) deleteTruck({ pid: current.pid })
        }}
        onCancel={closeDialog}
      />
      <CreateTruckDialog
        action={manageAction}
        currentRecord={manageAction === 'edit' ? currentRow : undefined}
        open={openDialog === 'manage'}
        onClose={closeDialog}
        onSuccess={async () => {
          await refetch()
        }}
      />
      {currentRow ? (
        <ViewTruckDialog
          truck={currentRow}
          open={openDialog === 'view'}
          onClose={closeDialog}
          onEdit={openEdit}
        />
      ) : null}
      <MaterialReactTable table={table} />
    </>
  )
}
