import type { MRT_ColumnDef } from 'material-react-table'

import { OrderStatusChip, OrderTypeChip } from '@/components/Chip'
import { CellContent } from '@/components/table/CellContent'
import {
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  OrderStatuses,
  OrderTypes,
} from '@/config/constants'
import { FALLBACK_MESSAGES } from '@/config/ui'
import type { CustomerProps } from '@/pages/customers/types'
import type { DeliveryOrderProps } from '@/pages/delivery-orders/types'
import type { TruckProps } from '@/pages/trucks/types'
import type { UserProps } from '@/pages/users/types'
import {
  customerDisplayName,
  formatDate,
  formatGallons,
  formatPricePerGallon,
  personFullName,
} from '@/utils/formatting'

// Column ids are the backend model's column names: the server sorts and filters by them.
// Names come from the nested customer / tank / driver / truck in the response; the
// customer, driver and truck filters match the foreign key exactly, with options from
// the lookup hooks.

interface ColumnLookups {
  customers: CustomerProps[]
  drivers: UserProps[]
  trucks: TruckProps[]
}

const STATUS_OPTIONS = Object.values(OrderStatuses).map((status) => ({
  label: ORDER_STATUS_LABELS[status],
  value: status,
}))

const TYPE_OPTIONS = Object.values(OrderTypes).map((type) => ({
  label: ORDER_TYPE_LABELS[type],
  value: type,
}))

const rightAligned = {
  muiTableBodyCellProps: { align: 'right' as const },
  muiTableHeadCellProps: { align: 'right' as const },
}

export const getDeliveryOrdersColumns = ({
  customers,
  drivers,
  trucks,
}: ColumnLookups): MRT_ColumnDef<DeliveryOrderProps>[] => [
  {
    accessorKey: 'order_number',
    header: 'Order #',
    size: 190,
    Cell: ({ row }) => <CellContent text={row.original.order_number} copyable />,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 140,
    filterVariant: 'select',
    filterSelectOptions: STATUS_OPTIONS,
    Cell: ({ row }) => <OrderStatusChip status={row.original.status} />,
  },
  {
    accessorKey: 'order_type',
    header: 'Type',
    size: 140,
    filterVariant: 'select',
    filterSelectOptions: TYPE_OPTIONS,
    Cell: ({ row }) => <OrderTypeChip type={row.original.order_type} />,
  },
  {
    accessorKey: 'customer_pid',
    header: 'Customer',
    size: 190,
    enableSorting: false,
    filterVariant: 'select',
    filterSelectOptions: customers.map((customer) => ({
      label: customerDisplayName(customer),
      value: customer.pid,
    })),
    Cell: ({ row }) => (
      <CellContent
        text={
          row.original.customer
            ? customerDisplayName(row.original.customer)
            : row.original.customer_pid
        }
      />
    ),
  },
  {
    accessorKey: 'tank_pid',
    header: 'Tank',
    size: 140,
    enableSorting: false,
    enableColumnFilter: false,
    Cell: ({ row }) => (
      <CellContent text={row.original.tank ? row.original.tank.label : row.original.tank_pid} />
    ),
  },
  {
    accessorKey: 'scheduled_on',
    header: 'Scheduled',
    size: 140,
    filterVariant: 'date-range',
    Cell: ({ row }) => (
      <CellContent
        text={formatDate(row.original.scheduled_on, '')}
        fallback={FALLBACK_MESSAGES.NOT_SCHEDULED}
      />
    ),
  },
  {
    accessorKey: 'driver_pid',
    header: 'Driver',
    size: 160,
    enableSorting: false,
    filterVariant: 'select',
    filterSelectOptions: drivers.map((driver) => ({
      label: personFullName(driver) ?? driver.email,
      value: driver.pid,
    })),
    Cell: ({ row }) => (
      <CellContent
        text={personFullName(row.original.driver)}
        fallback={FALLBACK_MESSAGES.UNASSIGNED}
      />
    ),
  },
  {
    accessorKey: 'truck_pid',
    header: 'Truck',
    size: 110,
    enableSorting: false,
    filterVariant: 'select',
    filterSelectOptions: trucks.map((truck) => ({ label: truck.truck_number, value: truck.pid })),
    Cell: ({ row }) => (
      <CellContent
        text={row.original.truck?.truck_number}
        fallback={FALLBACK_MESSAGES.UNASSIGNED}
      />
    ),
  },
  {
    accessorKey: 'requested_gallons',
    header: 'Requested',
    size: 120,
    enableColumnFilter: false,
    ...rightAligned,
    Cell: ({ row }) => <CellContent text={formatGallons(row.original.requested_gallons)} />,
  },
  {
    accessorKey: 'delivered_gallons',
    header: 'Delivered',
    size: 120,
    enableColumnFilter: false,
    ...rightAligned,
    Cell: ({ row }) => <CellContent text={formatGallons(row.original.delivered_gallons, '')} />,
  },
  {
    accessorKey: 'price_per_gallon',
    header: 'Price',
    size: 130,
    enableColumnFilter: false,
    ...rightAligned,
    Cell: ({ row }) => <CellContent text={formatPricePerGallon(row.original.price_per_gallon)} />,
  },
]
