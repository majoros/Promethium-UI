import type { MRT_ColumnDef } from 'material-react-table'

import { PaymentMethodChip } from '@/components/Chip'
import { CellContent } from '@/components/table/CellContent'
import { PAYMENT_METHOD_LABELS, PaymentMethods } from '@/config/constants'
import type { CustomerProps } from '@/pages/customers/types'
import type { InvoiceProps } from '@/pages/invoices/types'
import type { UserProps } from '@/pages/users/types'
import type { Pid } from '@/types'
import { customerDisplayName, formatCurrency, formatDate, personFullName } from '@/utils/formatting'

import type { PaymentProps } from '../types'

// Column ids are the backend model's column names: the server sorts and filters by
// them. The payment carries only ids, so the invoice number, customer and recording
// user come from the lookup maps; rows outside the lookups fall back to the id.

interface ColumnLookups {
  invoicesByPid: Map<Pid, InvoiceProps>
  customersByPid: Map<Pid, CustomerProps>
  users: UserProps[]
  usersByPid: Map<Pid, UserProps>
}

const METHOD_OPTIONS = Object.values(PaymentMethods).map((method) => ({
  label: PAYMENT_METHOD_LABELS[method],
  value: method,
}))

const rightAligned = {
  muiTableBodyCellProps: { align: 'right' as const },
  muiTableHeadCellProps: { align: 'right' as const },
}

export const getPaymentsColumns = ({
  invoicesByPid,
  customersByPid,
  users,
  usersByPid,
}: ColumnLookups): MRT_ColumnDef<PaymentProps>[] => [
  {
    accessorKey: 'paid_on',
    header: 'Paid On',
    size: 130,
    filterVariant: 'date-range',
    Cell: ({ row }) => <CellContent text={formatDate(row.original.paid_on)} />,
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    size: 120,
    enableColumnFilter: false,
    ...rightAligned,
    Cell: ({ row }) => <CellContent text={formatCurrency(row.original.amount)} />,
  },
  {
    accessorKey: 'method',
    header: 'Method',
    size: 140,
    filterVariant: 'select',
    filterSelectOptions: METHOD_OPTIONS,
    Cell: ({ row }) => <PaymentMethodChip method={row.original.method} />,
  },
  {
    accessorKey: 'reference',
    header: 'Reference',
    size: 160,
    Cell: ({ row }) => <CellContent text={row.original.reference} copyable fallback='' />,
  },
  {
    accessorKey: 'invoice_pid',
    header: 'Invoice #',
    size: 190,
    enableSorting: false,
    enableColumnFilter: false,
    Cell: ({ row }) => (
      <CellContent
        text={
          invoicesByPid.get(row.original.invoice_pid)?.invoice_number ?? row.original.invoice_pid
        }
      />
    ),
  },
  {
    id: 'customer',
    accessorFn: (row) => {
      const invoice = invoicesByPid.get(row.invoice_pid)
      return invoice ? customerDisplayName(customersByPid.get(invoice.customer_pid), '') : ''
    },
    header: 'Customer',
    size: 200,
    enableSorting: false,
    enableColumnFilter: false,
    Cell: ({ cell }) => <CellContent text={cell.getValue<string>()} />,
  },
  {
    accessorKey: 'recorded_by_pid',
    header: 'Recorded By',
    size: 160,
    enableSorting: false,
    filterVariant: 'select',
    filterSelectOptions: users.map((user) => ({
      label: personFullName(user) ?? user.email,
      value: user.pid,
    })),
    Cell: ({ row }) => (
      <CellContent text={personFullName(usersByPid.get(row.original.recorded_by_pid ?? ''))} />
    ),
  },
  {
    accessorKey: 'notes',
    header: 'Notes',
    size: 220,
    enableSorting: false,
    Cell: ({ row }) => <CellContent text={row.original.notes} fallback='' />,
  },
]
