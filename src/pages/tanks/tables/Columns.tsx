import type { MRT_ColumnDef } from 'material-react-table'

import { EnabledStatusChip } from '@/components/Chip'
import { CellContent } from '@/components/table/CellContent'
import type { CustomerProps } from '@/pages/customers/types'
import type { TankProps } from '@/pages/tanks/types'
import type { Pid } from '@/types'
import { customerDisplayName, formatDate, formatGallons } from '@/utils/formatting'

// Column ids are the backend model's column names: the server sorts and filters by them.
// The customer column filters by exact customer_pid, with the options built from the
// customer lookup, since the tank response has no customer name to match on.

const ENABLED_OPTIONS = [
  { label: 'Enabled', value: 'true' },
  { label: 'Disabled', value: 'false' },
]

export const getTanksColumns = (
  customersByPid: Map<Pid, CustomerProps>,
  customers: CustomerProps[]
): MRT_ColumnDef<TankProps>[] => [
  {
    accessorKey: 'label',
    header: 'Label',
    size: 150,
    Cell: ({ row }) => <CellContent text={row.original.label} />,
  },
  {
    accessorKey: 'customer_pid',
    header: 'Customer',
    size: 200,
    enableSorting: false,
    filterVariant: 'select',
    filterSelectOptions: customers.map((customer) => ({
      label: customerDisplayName(customer),
      value: customer.pid,
    })),
    Cell: ({ row }) => {
      const customer = customersByPid.get(row.original.customer_pid)
      return (
        <CellContent text={customer ? customerDisplayName(customer) : row.original.customer_pid} />
      )
    },
  },
  {
    accessorKey: 'street_address',
    header: 'Delivery Address',
    size: 200,
    Cell: ({ row }) => <CellContent text={row.original.street_address} />,
  },
  {
    accessorKey: 'town',
    header: 'Town',
    size: 140,
    Cell: ({ row }) => <CellContent text={row.original.town} />,
  },
  {
    accessorKey: 'state',
    header: 'State',
    size: 80,
    Cell: ({ row }) => <CellContent text={row.original.state} />,
  },
  {
    accessorKey: 'capacity_gallons',
    header: 'Capacity',
    size: 120,
    enableColumnFilter: false,
    muiTableBodyCellProps: { align: 'right' },
    muiTableHeadCellProps: { align: 'right' },
    Cell: ({ row }) => <CellContent text={formatGallons(row.original.capacity_gallons)} />,
  },
  {
    accessorKey: 'estimated_daily_usage_gallons',
    header: 'Daily Usage',
    size: 120,
    enableColumnFilter: false,
    muiTableBodyCellProps: { align: 'right' },
    muiTableHeadCellProps: { align: 'right' },
    Cell: ({ row }) => (
      <CellContent text={formatGallons(row.original.estimated_daily_usage_gallons, '')} />
    ),
  },
  {
    accessorKey: 'last_delivery_on',
    header: 'Last Delivery',
    size: 130,
    enableColumnFilter: false,
    Cell: ({ row }) => <CellContent text={formatDate(row.original.last_delivery_on, '')} />,
  },
  {
    accessorKey: 'enabled',
    header: 'Status',
    size: 120,
    filterVariant: 'select',
    filterSelectOptions: ENABLED_OPTIONS,
    Cell: ({ row }) => <EnabledStatusChip enabled={row.original.enabled} />,
  },
]
