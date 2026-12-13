import { Typography } from '@mui/material'
import type { MRT_ColumnDef } from 'material-react-table'

import { InvoiceStatusChip } from '@/components/Chip'
import { CellContent } from '@/components/table/CellContent'
import { INVOICE_STATUS_LABELS, InvoiceStatuses } from '@/config/constants'
import type { CustomerProps } from '@/pages/customers/types'
import type { Pid } from '@/types'
import { customerDisplayName, formatCurrency, formatDate } from '@/utils/formatting'

import { amountPaid, balanceDue, isOverdue } from '../helpers'
import type { InvoiceProps } from '../types'

// Column ids are the backend model's column names: the server sorts and filters by
// them. Paid and Balance are derived from the payments on each row, so they are
// display-only. The customer filter matches the foreign key exactly, with options from
// the customer lookup.

interface ColumnLookups {
  customers: CustomerProps[]
  customersByPid: Map<Pid, CustomerProps>
}

const STATUS_OPTIONS = Object.values(InvoiceStatuses).map((status) => ({
  label: INVOICE_STATUS_LABELS[status],
  value: status,
}))

const rightAligned = {
  muiTableBodyCellProps: { align: 'right' as const },
  muiTableHeadCellProps: { align: 'right' as const },
}

export const getInvoicesColumns = ({
  customers,
  customersByPid,
}: ColumnLookups): MRT_ColumnDef<InvoiceProps>[] => [
  {
    accessorKey: 'invoice_number',
    header: 'Invoice #',
    size: 190,
    Cell: ({ row }) => <CellContent text={row.original.invoice_number} copyable />,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 150,
    filterVariant: 'select',
    filterSelectOptions: STATUS_OPTIONS,
    Cell: ({ row }) => <InvoiceStatusChip status={row.original.status} />,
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
    accessorKey: 'issued_on',
    header: 'Issued',
    size: 130,
    filterVariant: 'date-range',
    Cell: ({ row }) => <CellContent text={formatDate(row.original.issued_on)} />,
  },
  {
    accessorKey: 'due_on',
    header: 'Due',
    size: 130,
    filterVariant: 'date-range',
    Cell: ({ row }) => {
      const overdue = isOverdue(row.original)
      return (
        <CellContent text={formatDate(row.original.due_on)}>
          <Typography
            variant='body2'
            component='span'
            color={overdue ? 'error' : undefined}
            fontWeight={overdue ? 600 : undefined}
            title={overdue ? 'Overdue' : undefined}
          >
            {formatDate(row.original.due_on)}
          </Typography>
        </CellContent>
      )
    },
  },
  {
    accessorKey: 'subtotal',
    header: 'Subtotal',
    size: 120,
    enableColumnFilter: false,
    ...rightAligned,
    Cell: ({ row }) => <CellContent text={formatCurrency(row.original.subtotal)} />,
  },
  {
    accessorKey: 'tax',
    header: 'Tax',
    size: 110,
    enableColumnFilter: false,
    ...rightAligned,
    Cell: ({ row }) => <CellContent text={formatCurrency(row.original.tax)} />,
  },
  {
    accessorKey: 'total',
    header: 'Total',
    size: 120,
    enableColumnFilter: false,
    ...rightAligned,
    Cell: ({ row }) => <CellContent text={formatCurrency(row.original.total)} />,
  },
  {
    id: 'amount_paid',
    accessorFn: (row) => amountPaid(row),
    header: 'Paid',
    size: 120,
    enableSorting: false,
    enableColumnFilter: false,
    ...rightAligned,
    Cell: ({ row }) => <CellContent text={formatCurrency(amountPaid(row.original))} />,
  },
  {
    id: 'balance_due',
    accessorFn: (row) => balanceDue(row),
    header: 'Balance',
    size: 120,
    enableSorting: false,
    enableColumnFilter: false,
    ...rightAligned,
    Cell: ({ row }) => {
      const balance = balanceDue(row.original)
      return (
        <CellContent text={formatCurrency(balance)}>
          <Typography
            variant='body2'
            component='span'
            fontWeight={balance > 0 ? 600 : undefined}
            color={balance > 0 && isOverdue(row.original) ? 'error' : undefined}
          >
            {formatCurrency(balance)}
          </Typography>
        </CellContent>
      )
    },
  },
]
