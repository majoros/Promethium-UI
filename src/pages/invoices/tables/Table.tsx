import BlockIcon from '@mui/icons-material/Block'
import PaymentsIcon from '@mui/icons-material/Payments'
import type { MRT_Row } from 'material-react-table'
import { MaterialReactTable } from 'material-react-table'
import { useSnackbar } from 'notistack'
import { useMemo, useState } from 'react'

import DeleteDialog from '@/components/dialogs/DeleteDialog'
import { RowActions } from '@/components/table/RowActions'
import { Toolbar } from '@/components/table/Toolbar'
import { API_ENDPOINTS } from '@/config/api'
import type { MoreAction } from '@/config/constants'
import { InvoiceStatuses, OBJECT_LABELS, isOpenInvoice } from '@/config/constants'
import { DISABLED_MESSAGES } from '@/config/ui'
import { useCustomMaterialReactTable } from '@/hooks/useCustomMaterialReactTable'
import { useDeleteRow, usePaginatedQuery } from '@/hooks/useTableActions'
import { useTableState } from '@/hooks/useTableState'
import { useCustomerOptions } from '@/pages/customers/hooks'
import RecordPaymentDialog from '@/pages/payments/dialogs/Record'
import { customerDisplayName } from '@/utils/formatting'
import { toServerFilters } from '@/utils/tableFilters'

import CreateInvoiceDialog from '../dialogs/Create'
import ViewInvoiceDialog from '../dialogs/View'
import VoidInvoiceDialog from '../dialogs/Void'
import { canVoid, hasPayments } from '../helpers'
import type { InvoiceProps } from '../types'
import { getInvoicesColumns } from './Columns'

// The invoice table. Besides view / edit / delete, each row's overflow menu records a
// payment or voids the invoice. Status follows payments on the server, so there is
// no status edit; which actions are enabled follows the backend's rules (InvoiceFactory).

type InvoiceDialog = 'view' | 'manage' | 'delete' | 'payment' | 'void'

const DELETE_MESSAGE =
  'Only invoices without payments can be deleted. Invoices that have been paid against stay on record; void them instead.'

export default function InvoiceTable() {
  const { enqueueSnackbar } = useSnackbar()

  const [openDialog, setOpenDialog] = useState<InvoiceDialog | null>(null)
  const [manageAction, setManageAction] = useState<'create' | 'edit'>('create')
  const [currentRow, setCurrentRow] = useState<MRT_Row<InvoiceProps>>()

  const {
    columnFilters,
    setColumnFilters,
    globalFilter,
    setGlobalFilter,
    sorting,
    setSorting,
    pagination,
    setPagination,
  } = useTableState({ initialSorting: [{ id: 'issued_on', desc: true }] })

  const serverFilters = useMemo(() => toServerFilters(columnFilters), [columnFilters])

  const { customers, byPid: customersByPid } = useCustomerOptions()

  const {
    data: result,
    isLoading,
    refetch,
  } = usePaginatedQuery<InvoiceProps>({
    path: API_ENDPOINTS.invoices.list,
    queryKeyPrefix: 'INVOICES_TABLE',
    object: OBJECT_LABELS.INVOICE,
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

  const refetchAndClose = async () => {
    await refetch()
    closeDialog()
  }

  const { mutate: deleteInvoice, isPending: isDeleting } = useDeleteRow({
    path: API_ENDPOINTS.invoices.one,
    object: OBJECT_LABELS.INVOICE,
    snackbar: enqueueSnackbar,
    onSuccess: refetchAndClose,
  })

  const columns = useMemo(
    () => getInvoicesColumns({ customers, customersByPid }),
    [customers, customersByPid]
  )

  const open = (dialog: InvoiceDialog, row: MRT_Row<InvoiceProps>) => {
    setCurrentRow(row)
    setOpenDialog(dialog)
  }

  const openEdit = (row: MRT_Row<InvoiceProps>) => {
    setManageAction('edit')
    open('manage', row)
  }

  const getMoreActions = (row: MRT_Row<InvoiceProps>): MoreAction[] => [
    {
      label: 'Record Payment',
      icon: <PaymentsIcon fontSize='small' />,
      handler: () => open('payment', row),
      disabled: !isOpenInvoice(row.original.status),
      disabledMessage: DISABLED_MESSAGES.INVOICE_NOT_OPEN,
    },
    {
      label: 'Void',
      icon: <BlockIcon fontSize='small' />,
      handler: () => open('void', row),
      disabled: !canVoid(row.original),
      disabledMessage: DISABLED_MESSAGES.INVOICE_NOT_VOIDABLE,
    },
  ]

  const table = useCustomMaterialReactTable<InvoiceProps>({
    columns,
    data: rows,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    initialState: { columnVisibility: { subtotal: false, tax: false } },
    renderTopToolbarCustomActions: ({ table }) =>
      Toolbar<InvoiceProps>({
        table,
        refetch,
        objectName: OBJECT_LABELS.INVOICE,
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
        edit={{
          disabled: row.original.status === InvoiceStatuses.VOID,
          disabledMessage: DISABLED_MESSAGES.INVOICE_VOID,
        }}
        delete={{
          disabled: hasPayments(row.original),
          disabledMessage: DISABLED_MESSAGES.INVOICE_NOT_DELETABLE,
        }}
        moreActions={getMoreActions(row)}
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
  const currentCustomer = current ? customersByPid.get(current.customer_pid) : undefined
  const deleteName = current
    ? `${current.invoice_number} (${customerDisplayName(currentCustomer)})`
    : undefined

  return (
    <>
      <DeleteDialog
        open={openDialog === 'delete'}
        title='Delete Invoice?'
        objectName={deleteName}
        message={DELETE_MESSAGE}
        isDeleting={isDeleting}
        onConfirm={() => {
          if (current) deleteInvoice({ pid: current.pid })
        }}
        onCancel={closeDialog}
      />
      <CreateInvoiceDialog
        action={manageAction}
        currentRecord={manageAction === 'edit' ? currentRow : undefined}
        currentCustomer={manageAction === 'edit' ? currentCustomer : undefined}
        open={openDialog === 'manage'}
        onClose={closeDialog}
        onSuccess={async () => {
          await refetch()
        }}
      />
      {currentRow && current ? (
        <>
          <ViewInvoiceDialog
            invoice={currentRow}
            customer={currentCustomer}
            open={openDialog === 'view'}
            onClose={closeDialog}
            onEdit={openEdit}
          />
          <RecordPaymentDialog
            action='create'
            invoice={current}
            customersByPid={customersByPid}
            open={openDialog === 'payment'}
            onClose={closeDialog}
            onSuccess={async () => {
              await refetch()
            }}
          />
          <VoidInvoiceDialog
            invoice={current}
            customer={currentCustomer}
            open={openDialog === 'void'}
            onClose={closeDialog}
            onSuccess={async () => {
              await refetch()
            }}
          />
        </>
      ) : null}
      <MaterialReactTable table={table} />
    </>
  )
}
