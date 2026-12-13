import CancelIcon from '@mui/icons-material/Cancel'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import EventIcon from '@mui/icons-material/Event'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import type { MRT_Row } from 'material-react-table'
import { MaterialReactTable } from 'material-react-table'
import { useSnackbar } from 'notistack'
import { useMemo, useState } from 'react'

import ConfirmDialog from '@/components/dialogs/ConfirmDialog'
import DeleteDialog from '@/components/dialogs/DeleteDialog'
import { RowActions } from '@/components/table/RowActions'
import { Toolbar } from '@/components/table/Toolbar'
import { API_ENDPOINTS } from '@/config/api'
import type { MoreAction } from '@/config/constants'
import { OBJECT_LABELS, OrderStatuses, isDeletableOrder, isOpenOrder } from '@/config/constants'
import { DISABLED_MESSAGES } from '@/config/ui'
import { useCustomMaterialReactTable } from '@/hooks/useCustomMaterialReactTable'
import { useDeleteRow, usePaginatedQuery, useRowAction } from '@/hooks/useTableActions'
import { useTableState } from '@/hooks/useTableState'
import { useCustomerOptions } from '@/pages/customers/hooks'
import type { DeliveryOrderProps } from '@/pages/delivery-orders/types'
import { useTruckOptions } from '@/pages/trucks/hooks'
import { useDriverOptions } from '@/pages/users/hooks'
import { customerDisplayName, formatGallons, personFullName } from '@/utils/formatting'
import { dayjs } from '@/utils/utils'

import CancelDeliveryOrderDialog from '../dialogs/Cancel'
import CompleteDeliveryOrderDialog from '../dialogs/Complete'
import CreateDeliveryOrderDialog from '../dialogs/Create'
import ScheduleDeliveryOrderDialog from '../dialogs/Schedule'
import ViewDeliveryOrderDialog from '../dialogs/View'
import { getDeliveryOrdersColumns } from './Columns'

// The delivery order table. Besides view / edit / delete, each row's overflow menu
// carries the lifecycle: schedule, dispatch, complete and cancel. Which are enabled
// follows the server's state machine (see the ALLOWED_TRANSITIONS in the backend).

type OrderDialog = 'view' | 'manage' | 'delete' | 'schedule' | 'dispatch' | 'complete' | 'cancel'

const DELETE_MESSAGE =
  'Only pending and cancelled orders can be deleted. Orders that went out on a truck stay on record; cancel them instead.'

const MORE_DISABLED = {
  SCHEDULE: 'Only pending or scheduled orders can be scheduled',
  DISPATCH: 'Only scheduled orders can be dispatched',
  COMPLETE: 'Only dispatched orders can be completed',
}

/** MRT's date-range filter holds Dayjs objects; the server wants YYYY-MM-DD. */
const toServerFilterValue = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map((v) => (dayjs.isDayjs(v) ? (v.isValid() ? v.format('YYYY-MM-DD') : '') : v))
    : value

/** An empty range filter ([null, null] when the filter row is first shown) means no filter. */
const isEmptyFilter = (value: unknown): boolean =>
  value === '' ||
  value === null ||
  value === undefined ||
  (Array.isArray(value) && value.every((v) => v === '' || v === null || v === undefined))

export default function DeliveryOrderTable() {
  const { enqueueSnackbar } = useSnackbar()

  const [openDialog, setOpenDialog] = useState<OrderDialog | null>(null)
  const [manageAction, setManageAction] = useState<'create' | 'edit'>('create')
  const [currentRow, setCurrentRow] = useState<MRT_Row<DeliveryOrderProps>>()

  const {
    columnFilters,
    setColumnFilters,
    globalFilter,
    setGlobalFilter,
    sorting,
    setSorting,
    pagination,
    setPagination,
  } = useTableState({ initialSorting: [{ id: 'created_at', desc: true }] })

  const serverFilters = useMemo(
    () =>
      columnFilters
        .map((filter) => ({ ...filter, value: toServerFilterValue(filter.value) }))
        .filter((filter) => !isEmptyFilter(filter.value)),
    [columnFilters]
  )

  const { customers } = useCustomerOptions()
  const { drivers } = useDriverOptions()
  const { trucks } = useTruckOptions()

  const {
    data: result,
    isLoading,
    refetch,
  } = usePaginatedQuery<DeliveryOrderProps>({
    path: API_ENDPOINTS.deliveryOrders.list,
    queryKeyPrefix: 'DELIVERY_ORDERS_TABLE',
    object: OBJECT_LABELS.DELIVERY_ORDER,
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

  const { mutate: deleteOrder, isPending: isDeleting } = useDeleteRow({
    path: API_ENDPOINTS.deliveryOrders.one,
    object: OBJECT_LABELS.DELIVERY_ORDER,
    snackbar: enqueueSnackbar,
    onSuccess: refetchAndClose,
  })

  const { mutate: dispatchOrder, isPending: isDispatching } = useRowAction<DeliveryOrderProps>({
    path: API_ENDPOINTS.deliveryOrders.dispatch,
    object: OBJECT_LABELS.DELIVERY_ORDER,
    action: 'dispatched',
    snackbar: enqueueSnackbar,
    onSuccess: refetchAndClose,
  })

  const columns = useMemo(
    () => getDeliveryOrdersColumns({ customers, drivers, trucks }),
    [customers, drivers, trucks]
  )

  const open = (dialog: OrderDialog, row: MRT_Row<DeliveryOrderProps>) => {
    setCurrentRow(row)
    setOpenDialog(dialog)
  }

  const openEdit = (row: MRT_Row<DeliveryOrderProps>) => {
    setManageAction('edit')
    open('manage', row)
  }

  const getMoreActions = (row: MRT_Row<DeliveryOrderProps>): MoreAction[] => {
    const { status } = row.original
    const canSchedule = status === OrderStatuses.PENDING || status === OrderStatuses.SCHEDULED
    return [
      {
        label: status === OrderStatuses.SCHEDULED ? 'Reschedule' : 'Schedule',
        icon: <EventIcon fontSize='small' />,
        handler: () => open('schedule', row),
        disabled: !canSchedule,
        disabledMessage: MORE_DISABLED.SCHEDULE,
      },
      {
        label: 'Dispatch',
        icon: <LocalShippingIcon fontSize='small' />,
        handler: () => open('dispatch', row),
        disabled: status !== OrderStatuses.SCHEDULED,
        disabledMessage: MORE_DISABLED.DISPATCH,
      },
      {
        label: 'Complete',
        icon: <CheckCircleIcon fontSize='small' />,
        handler: () => open('complete', row),
        disabled: status !== OrderStatuses.DISPATCHED,
        disabledMessage: MORE_DISABLED.COMPLETE,
      },
      {
        label: 'Cancel',
        icon: <CancelIcon fontSize='small' />,
        handler: () => open('cancel', row),
        disabled: !isOpenOrder(status),
        disabledMessage: DISABLED_MESSAGES.ORDER_NOT_OPEN,
      },
    ]
  }

  const table = useCustomMaterialReactTable<DeliveryOrderProps>({
    columns,
    data: rows,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    initialState: { columnVisibility: { price_per_gallon: false } },
    renderTopToolbarCustomActions: ({ table }) =>
      Toolbar<DeliveryOrderProps>({
        table,
        refetch,
        objectName: OBJECT_LABELS.DELIVERY_ORDER,
        createLabel: 'Create Order',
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
          disabled: !isOpenOrder(row.original.status),
          disabledMessage: DISABLED_MESSAGES.ORDER_NOT_OPEN,
        }}
        delete={{
          disabled: !isDeletableOrder(row.original.status),
          disabledMessage: DISABLED_MESSAGES.ORDER_NOT_DELETABLE,
        }}
        moreActions={getMoreActions(row)}
      />
    ),
    rowCount: result?.meta?.total_row_count ?? 0,
    state: {
      columnFilters,
      globalFilter,
      isLoading,
      isSaving: isDeleting || isDispatching,
      pagination,
      sorting,
    },
  })

  const current = currentRow?.original
  const deleteName = current
    ? `${current.order_number} (${customerDisplayName(current.customer)})`
    : undefined

  return (
    <>
      <DeleteDialog
        open={openDialog === 'delete'}
        title='Delete Delivery Order?'
        objectName={deleteName}
        message={DELETE_MESSAGE}
        isDeleting={isDeleting}
        onConfirm={() => {
          if (current) deleteOrder({ pid: current.pid })
        }}
        onCancel={closeDialog}
      />
      <CreateDeliveryOrderDialog
        action={manageAction}
        currentRecord={manageAction === 'edit' ? currentRow : undefined}
        open={openDialog === 'manage'}
        onClose={closeDialog}
        onSuccess={async () => {
          await refetch()
        }}
      />
      {currentRow && current ? (
        <>
          <ViewDeliveryOrderDialog
            order={currentRow}
            open={openDialog === 'view'}
            onClose={closeDialog}
            onEdit={openEdit}
          />
          <ScheduleDeliveryOrderDialog
            order={current}
            open={openDialog === 'schedule'}
            onClose={closeDialog}
            onSuccess={async () => {
              await refetch()
            }}
          />
          <ConfirmDialog
            open={openDialog === 'dispatch'}
            title={`Dispatch ${current.order_number}?`}
            confirmLabel='Dispatch'
            confirmIcon={<LocalShippingIcon />}
            isProcessing={isDispatching}
            onConfirm={() => dispatchOrder({ pid: current.pid })}
            onClose={closeDialog}
            testId='delivery-orders-dispatch-dialog'
          >
            {personFullName(current.driver) ?? 'The driver'} will be marked as on the road
            {current.truck ? ` in truck ${current.truck.truck_number}` : ''} with{' '}
            {formatGallons(current.requested_gallons)} for {customerDisplayName(current.customer)}.
          </ConfirmDialog>
          <CompleteDeliveryOrderDialog
            order={current}
            open={openDialog === 'complete'}
            onClose={closeDialog}
            onSuccess={async () => {
              await refetch()
            }}
          />
          <CancelDeliveryOrderDialog
            order={current}
            open={openDialog === 'cancel'}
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
