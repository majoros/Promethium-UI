import type { MRT_ColumnDef } from 'material-react-table'

import { CustomerTypeChip, EnabledStatusChip } from '@/components/Chip'
import { CellContent } from '@/components/table/CellContent'
import { CUSTOMER_TYPE_LABELS, CustomerTypes } from '@/config/constants'
import type { CustomerProps } from '@/pages/customers/types'

// Column ids are the backend model's column names: the server sorts and filters by them.

const CUSTOMER_TYPE_OPTIONS = Object.values(CustomerTypes).map((value) => ({
  label: CUSTOMER_TYPE_LABELS[value],
  value,
}))

const ENABLED_OPTIONS = [
  { label: 'Enabled', value: 'true' },
  { label: 'Disabled', value: 'false' },
]

export const getCustomersColumns = (): MRT_ColumnDef<CustomerProps>[] => [
  {
    accessorKey: 'last_name',
    header: 'Name',
    size: 180,
    Cell: ({ row }) => (
      <CellContent text={`${row.original.last_name}, ${row.original.first_name}`} />
    ),
  },
  {
    accessorKey: 'business_name',
    header: 'Business',
    size: 180,
    Cell: ({ row }) => <CellContent text={row.original.business_name} fallback='' />,
  },
  {
    accessorKey: 'customer_type',
    header: 'Type',
    size: 130,
    filterVariant: 'select',
    filterSelectOptions: CUSTOMER_TYPE_OPTIONS,
    Cell: ({ row }) => <CustomerTypeChip type={row.original.customer_type} />,
  },
  {
    accessorKey: 'email',
    header: 'Email',
    size: 200,
    Cell: ({ row }) => <CellContent text={row.original.email} copyable fallback='' />,
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    size: 140,
    Cell: ({ row }) => <CellContent text={row.original.phone} copyable fallback='' />,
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
    accessorKey: 'tanks',
    header: 'Tanks',
    size: 80,
    enableSorting: false,
    enableColumnFilter: false,
    Cell: ({ row }) => <CellContent text={String(row.original.tanks?.length ?? 0)} />,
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
