import type { MRT_ColumnDef } from 'material-react-table'

import { EnabledStatusChip } from '@/components/Chip'
import { CellContent } from '@/components/table/CellContent'
import type { TruckProps } from '@/pages/trucks/types'
import { formatGallons } from '@/utils/formatting'

// Column ids are the backend model's column names: the server sorts and filters by them.

const ENABLED_OPTIONS = [
  { label: 'In Service', value: 'true' },
  { label: 'Out of Service', value: 'false' },
]

export const getTrucksColumns = (): MRT_ColumnDef<TruckProps>[] => [
  {
    accessorKey: 'truck_number',
    header: 'Truck #',
    size: 120,
    Cell: ({ row }) => <CellContent text={row.original.truck_number} copyable />,
  },
  {
    accessorKey: 'license_plate',
    header: 'License Plate',
    size: 140,
    Cell: ({ row }) => <CellContent text={row.original.license_plate} copyable fallback='' />,
  },
  {
    accessorKey: 'make',
    header: 'Make',
    size: 140,
    Cell: ({ row }) => <CellContent text={row.original.make} fallback='' />,
  },
  {
    accessorKey: 'model',
    header: 'Model',
    size: 140,
    Cell: ({ row }) => <CellContent text={row.original.model} fallback='' />,
  },
  {
    accessorKey: 'model_year',
    header: 'Year',
    size: 90,
    enableColumnFilter: false,
    Cell: ({ row }) => <CellContent text={row.original.model_year?.toString()} fallback='' />,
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
    accessorKey: 'enabled',
    header: 'Status',
    size: 140,
    filterVariant: 'select',
    filterSelectOptions: ENABLED_OPTIONS,
    Cell: ({ row }) => (
      <EnabledStatusChip
        enabled={row.original.enabled}
        activeLabel='In Service'
        inactiveLabel='Out of Service'
      />
    ),
  },
  {
    accessorKey: 'notes',
    header: 'Notes',
    size: 200,
    enableSorting: false,
    Cell: ({ row }) => <CellContent text={row.original.notes} fallback='' />,
  },
]
