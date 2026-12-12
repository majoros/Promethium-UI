import { useMemo } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import Chip from '@mui/material/Chip'
import {
  MaterialReactTable,
  useMaterialReactTable,
  type MRT_ColumnDef,
} from 'material-react-table'
import { sampleItems, type Item, type Status } from '@/data/sample'

export const Route = createFileRoute('/_dashboard/data')({
  component: DataPage,
})

const statusColor: Record<Status, 'success' | 'warning' | 'error'> = {
  active: 'success',
  pending: 'warning',
  error: 'error',
}

function DataPage() {
  const columns = useMemo<MRT_ColumnDef<Item>[]>(
    () => [
      { accessorKey: 'id', header: 'ID', size: 80 },
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'owner', header: 'Owner' },
      {
        accessorKey: 'status',
        header: 'Status',
        filterVariant: 'select',
        filterSelectOptions: ['active', 'pending', 'error'],
        Cell: ({ cell }) => {
          const status = cell.getValue<Status>()
          return <Chip size="small" label={status} color={statusColor[status]} />
        },
      },
      { accessorKey: 'updatedAt', header: 'Updated' },
    ],
    [],
  )

  const table = useMaterialReactTable({
    columns,
    data: sampleItems,
    enableColumnResizing: true,
    enableDensityToggle: false,
    initialState: { density: 'compact', pagination: { pageIndex: 0, pageSize: 20 } },
  })

  return <MaterialReactTable table={table} />
}
