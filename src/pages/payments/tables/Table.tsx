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
import { useInvoiceOptions } from '@/pages/invoices/hooks'
import { useUserOptions } from '@/pages/users/hooks'
import { formatCurrency } from '@/utils/formatting'
import { toServerFilters } from '@/utils/tableFilters'

import RecordPaymentDialog from '../dialogs/Record'
import ViewPaymentDialog from '../dialogs/View'
import type { PaymentProps } from '../types'
import { getPaymentsColumns } from './Columns'

// The payment table: every payment on file, newest first. Payments carry only ids,
// so invoice numbers, customers and recording users come from the lookup hooks.

type PaymentDialog = 'view' | 'manage' | 'delete'

const DELETE_MESSAGE =
  'The payment is removed and the balance reopens on its invoice, which goes back to open or partially paid.'

export default function PaymentTable() {
  const { enqueueSnackbar } = useSnackbar()

  const [openDialog, setOpenDialog] = useState<PaymentDialog | null>(null)
  const [manageAction, setManageAction] = useState<'create' | 'edit'>('create')
  const [currentRow, setCurrentRow] = useState<MRT_Row<PaymentProps>>()

  const {
    columnFilters,
    setColumnFilters,
    globalFilter,
    setGlobalFilter,
    sorting,
    setSorting,
    pagination,
    setPagination,
  } = useTableState({ initialSorting: [{ id: 'paid_on', desc: true }] })

  const serverFilters = useMemo(() => toServerFilters(columnFilters), [columnFilters])

  const { byPid: customersByPid } = useCustomerOptions()
  const { byPid: invoicesByPid, refetch: refetchInvoices } = useInvoiceOptions()
  const { users, byPid: usersByPid } = useUserOptions()

  const {
    data: result,
    isLoading,
    refetch,
  } = usePaginatedQuery<PaymentProps>({
    path: API_ENDPOINTS.payments.list,
    queryKeyPrefix: 'PAYMENTS_TABLE',
    object: OBJECT_LABELS.PAYMENT,
    columnFilters: serverFilters,
    globalFilter,
    pagination,
    sorting,
    snackbar: enqueueSnackbar,
  })
  const rows = result?.data ?? []

  // A payment changes its invoice's status and balance, so refresh both.
  const refetchAll = async () => {
    await Promise.all([refetch(), refetchInvoices()])
  }

  const closeDialog = () => {
    setOpenDialog(null)
    setCurrentRow(undefined)
  }

  const refetchAndClose = async () => {
    await refetchAll()
    closeDialog()
  }

  const { mutate: deletePayment, isPending: isDeleting } = useDeleteRow({
    path: API_ENDPOINTS.payments.one,
    object: OBJECT_LABELS.PAYMENT,
    snackbar: enqueueSnackbar,
    onSuccess: refetchAndClose,
  })

  const columns = useMemo(
    () => getPaymentsColumns({ invoicesByPid, customersByPid, users, usersByPid }),
    [invoicesByPid, customersByPid, users, usersByPid]
  )

  const open = (dialog: PaymentDialog, row: MRT_Row<PaymentProps>) => {
    setCurrentRow(row)
    setOpenDialog(dialog)
  }

  const openEdit = (row: MRT_Row<PaymentProps>) => {
    setManageAction('edit')
    open('manage', row)
  }

  const table = useCustomMaterialReactTable<PaymentProps>({
    columns,
    data: rows,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    initialState: { columnVisibility: { notes: false } },
    renderTopToolbarCustomActions: ({ table }) =>
      Toolbar<PaymentProps>({
        table,
        refetch: refetchAll,
        objectName: OBJECT_LABELS.PAYMENT,
        createLabel: 'Record Payment',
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
  const currentInvoice = current ? invoicesByPid.get(current.invoice_pid) : undefined
  const currentCustomer = currentInvoice
    ? customersByPid.get(currentInvoice.customer_pid)
    : undefined
  const deleteName = current
    ? `${formatCurrency(current.amount)} on ${currentInvoice?.invoice_number ?? current.invoice_pid}`
    : undefined

  return (
    <>
      <DeleteDialog
        open={openDialog === 'delete'}
        title='Delete Payment?'
        objectName={deleteName}
        message={DELETE_MESSAGE}
        isDeleting={isDeleting}
        onConfirm={() => {
          if (current) deletePayment({ pid: current.pid })
        }}
        onCancel={closeDialog}
      />
      <RecordPaymentDialog
        action={manageAction}
        currentRecord={manageAction === 'edit' ? current : undefined}
        invoice={manageAction === 'edit' ? currentInvoice : undefined}
        customersByPid={customersByPid}
        open={openDialog === 'manage'}
        onClose={closeDialog}
        onSuccess={refetchAll}
      />
      {currentRow && current ? (
        <ViewPaymentDialog
          payment={currentRow}
          invoice={currentInvoice}
          customer={currentCustomer}
          recordedBy={current.recorded_by_pid ? usersByPid.get(current.recorded_by_pid) : undefined}
          open={openDialog === 'view'}
          onClose={closeDialog}
          onEdit={openEdit}
        />
      ) : null}
      <MaterialReactTable table={table} />
    </>
  )
}
