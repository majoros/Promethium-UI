import {
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import type { MRT_Row } from 'material-react-table'
import { useSnackbar } from 'notistack'

import { EditButton } from '@/components/Button'
import { InvoiceStatusChip, PaymentMethodChip } from '@/components/Chip'
import ViewDialog from '@/components/dialogs/ViewDialog'
import { API_ENDPOINTS } from '@/config/api'
import { InvoiceStatuses, OBJECT_LABELS } from '@/config/constants'
import { FALLBACK_MESSAGES } from '@/config/ui'
import { useObjectQuery } from '@/hooks/useTableActions'
import type { CustomerProps } from '@/pages/customers/types'
import type { DeliveryOrderProps } from '@/pages/delivery-orders/types'
import { formatCurrency, formatDate } from '@/utils/formatting'

import { getInvoiceFields } from '../fields'
import { amountPaid, isOverdue } from '../helpers'
import type { InvoiceProps } from '../types'

// Types

interface ViewInvoiceDialogProps {
  readonly invoice: MRT_Row<InvoiceProps>
  readonly customer?: CustomerProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onEdit?: (row: MRT_Row<InvoiceProps>) => void
}

// Component

export default function ViewInvoiceDialog({
  invoice,
  customer,
  open,
  onClose,
  onEdit,
}: ViewInvoiceDialogProps) {
  const { enqueueSnackbar } = useSnackbar()
  const data = invoice.original

  // The invoice only carries the order id; fetch the order for its number.
  const { data: orderResult } = useObjectQuery<DeliveryOrderProps>({
    path: API_ENDPOINTS.deliveryOrders.one,
    queryKeyPrefix: 'DELIVERY_ORDER',
    object: OBJECT_LABELS.DELIVERY_ORDER,
    params: { pid: data.order_pid },
    snackbar: enqueueSnackbar,
    enabled: open && data.order_pid !== null,
  })

  const fields = getInvoiceFields(data, { customer, order: orderResult?.data ?? null })
  fields.splice(fields.length - 4, 0, {
    label: 'Payments',
    value: data.payments,
    type: 'custom',
    size: { xs: 12, sm: 12 },
    render: () => <PaymentsList invoice={data} />,
  })

  return (
    <ViewDialog
      open={open}
      onClose={onClose}
      title={data.invoice_number}
      header={
        <Stack direction='row' spacing={1}>
          <InvoiceStatusChip status={data.status} />
          {isOverdue(data) ? <Chip size='small' color='error' label='Overdue' /> : null}
        </Stack>
      }
      fields={fields}
      actions={
        onEdit && data.status !== InvoiceStatuses.VOID ? (
          <EditButton onClick={() => onEdit(invoice)} />
        ) : undefined
      }
      testId='invoices-view-dialog'
    />
  )
}

// The payments applied to the invoice, newest first.

function PaymentsList({ invoice }: { readonly invoice: InvoiceProps }) {
  const payments = [...(invoice.payments ?? [])].sort((a, b) =>
    (b.paid_on ?? '').localeCompare(a.paid_on ?? '')
  )
  if (payments.length === 0) {
    return (
      <Typography variant='body2' color='text.disabled'>
        {FALLBACK_MESSAGES.NO_PAYMENTS}
      </Typography>
    )
  }
  return (
    <Table size='small' sx={{ mt: 0.5 }}>
      <TableHead>
        <TableRow>
          <TableCell>Paid On</TableCell>
          <TableCell>Method</TableCell>
          <TableCell>Reference</TableCell>
          <TableCell align='right'>Amount</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {payments.map((payment) => (
          <TableRow key={payment.pid}>
            <TableCell>{formatDate(payment.paid_on)}</TableCell>
            <TableCell>
              <PaymentMethodChip method={payment.method} />
            </TableCell>
            <TableCell>{payment.reference ?? ''}</TableCell>
            <TableCell align='right'>{formatCurrency(payment.amount)}</TableCell>
          </TableRow>
        ))}
        <TableRow>
          <TableCell colSpan={3} sx={{ fontWeight: 600 }}>
            Total paid
          </TableCell>
          <TableCell align='right' sx={{ fontWeight: 600 }}>
            {formatCurrency(amountPaid(invoice))}
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}
