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
import type { UserProps } from '@/pages/users/types'
import { personFullName } from '@/utils/formatting'
import { toServerFilters } from '@/utils/tableFilters'

import CreateUserDialog from '../dialogs/Create'
import ViewUserDialog from '../dialogs/View'
import { getUsersColumns } from './Columns'

// Staff accounts. Deleting a user detaches them from past deliveries and payments
// they recorded, so the delete dialog steers toward disabling the login instead.

type UserDialog = 'view' | 'manage' | 'delete'

const DELETE_MESSAGE =
  'Deliveries and payments this user handled stay on record but will no longer name them. To only stop them logging in, disable the user instead.'

export default function UserTable() {
  const { enqueueSnackbar } = useSnackbar()

  const [openDialog, setOpenDialog] = useState<UserDialog | null>(null)
  const [manageAction, setManageAction] = useState<'create' | 'edit'>('create')
  const [currentRow, setCurrentRow] = useState<MRT_Row<UserProps>>()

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

  const serverFilters = useMemo(() => toServerFilters(columnFilters), [columnFilters])

  const {
    data: result,
    isLoading,
    refetch,
  } = usePaginatedQuery<UserProps>({
    path: API_ENDPOINTS.users.list,
    queryKeyPrefix: 'USERS_TABLE',
    object: OBJECT_LABELS.USER,
    columnFilters: serverFilters,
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

  const { mutate: deleteUser, isPending: isDeleting } = useDeleteRow({
    path: API_ENDPOINTS.users.one,
    object: OBJECT_LABELS.USER,
    snackbar: enqueueSnackbar,
    onSuccess: async () => {
      await refetch()
      closeDialog()
    },
  })

  const columns = useMemo(() => getUsersColumns(), [])

  const open = (dialog: UserDialog, row: MRT_Row<UserProps>) => {
    setCurrentRow(row)
    setOpenDialog(dialog)
  }

  const openEdit = (row: MRT_Row<UserProps>) => {
    setManageAction('edit')
    open('manage', row)
  }

  const table = useCustomMaterialReactTable<UserProps>({
    columns,
    data: rows,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    initialState: { columnVisibility: { hire_date: false } },
    renderTopToolbarCustomActions: ({ table }) =>
      Toolbar<UserProps>({
        table,
        refetch,
        objectName: OBJECT_LABELS.USER,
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
    ? `${personFullName(current) ?? current.email} (${current.email})`
    : undefined

  return (
    <>
      <DeleteDialog
        open={openDialog === 'delete'}
        title='Delete User?'
        objectName={deleteName}
        message={DELETE_MESSAGE}
        isDeleting={isDeleting}
        onConfirm={() => {
          if (current) deleteUser({ pid: current.pid })
        }}
        onCancel={closeDialog}
      />
      <CreateUserDialog
        action={manageAction}
        currentRecord={manageAction === 'edit' ? currentRow : undefined}
        open={openDialog === 'manage'}
        onClose={closeDialog}
        onSuccess={async () => {
          await refetch()
        }}
      />
      {currentRow ? (
        <ViewUserDialog
          user={currentRow}
          open={openDialog === 'view'}
          onClose={closeDialog}
          onEdit={openEdit}
        />
      ) : null}
      <MaterialReactTable table={table} />
    </>
  )
}
