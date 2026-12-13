import type { ViewField } from '@/components/ViewFields'
import { INVOICE_STATUS_LABELS } from '@/config/constants'
import type { CustomerProps } from '@/pages/customers/types'
import type { DeliveryOrderProps } from '@/pages/delivery-orders/types'
import { customerDisplayName, formatCurrency, formatDate, formatDateTime } from '@/utils/formatting'

import { amountPaid, balanceDue, isOverdue } from './helpers'
import type { InvoiceProps } from './types'

// The read-only fields for the invoice View dialog. The response carries only the
// customer and order ids, so the caller passes what it has resolved.

interface InvoiceFieldLookups {
  customer?: CustomerProps
  order?: DeliveryOrderProps | null
}

export function getInvoiceFields(
  data: InvoiceProps,
  { customer, order }: InvoiceFieldLookups = {}
): ViewField[] {
  const overdue = isOverdue(data)
  return [
    { label: 'Invoice Number', value: data.invoice_number },
    { label: 'Status', value: INVOICE_STATUS_LABELS[data.status] },
    {
      label: 'Customer',
      value: customer ? customerDisplayName(customer) : data.customer_pid,
    },
    {
      label: 'Delivery Order',
      value: order ? order.order_number : data.order_pid ? data.order_pid : null,
    },
    { label: 'Issued On', value: formatDate(data.issued_on) },
    {
      label: 'Due On',
      value: `${formatDate(data.due_on)}${overdue ? ' (overdue)' : ''}`,
    },
    { label: 'Subtotal', value: formatCurrency(data.subtotal) },
    { label: 'Tax', value: formatCurrency(data.tax) },
    { label: 'Total', value: formatCurrency(data.total) },
    { label: 'Paid', value: formatCurrency(amountPaid(data)) },
    { label: 'Balance Due', value: formatCurrency(balanceDue(data)) },
    { label: 'Notes', value: data.notes, size: { xs: 12, sm: 12 } },
    { label: 'ID', value: data.pid },
    { label: 'Customer ID', value: data.customer_pid },
    { label: 'Created', value: formatDateTime(data.created_at) },
    { label: 'Updated', value: formatDateTime(data.updated_at) },
  ]
}
