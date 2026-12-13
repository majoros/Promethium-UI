import type { ViewField } from '@/components/ViewFields'
import { PAYMENT_METHOD_LABELS } from '@/config/constants'
import type { CustomerProps } from '@/pages/customers/types'
import type { InvoiceProps } from '@/pages/invoices/types'
import type { UserProps } from '@/pages/users/types'
import {
  customerDisplayName,
  formatCurrency,
  formatDate,
  formatDateTime,
  personFullName,
} from '@/utils/formatting'

import type { PaymentProps } from './types'

// The read-only fields for the payment View dialog. The response carries only ids
// for the invoice and the recording user, so the caller passes what it has resolved.

interface PaymentFieldLookups {
  invoice?: InvoiceProps
  customer?: CustomerProps
  recordedBy?: UserProps
}

export function getPaymentFields(
  data: PaymentProps,
  { invoice, customer, recordedBy }: PaymentFieldLookups = {}
): ViewField[] {
  return [
    { label: 'Amount', value: formatCurrency(data.amount) },
    { label: 'Method', value: PAYMENT_METHOD_LABELS[data.method] },
    { label: 'Paid On', value: formatDate(data.paid_on) },
    { label: 'Reference', value: data.reference },
    { label: 'Invoice', value: invoice ? invoice.invoice_number : data.invoice_pid },
    { label: 'Customer', value: customer ? customerDisplayName(customer) : null },
    {
      label: 'Recorded By',
      value: recordedBy ? personFullName(recordedBy) : data.recorded_by_pid,
    },
    { label: 'Notes', value: data.notes, size: { xs: 12, sm: 12 } },
    { label: 'ID', value: data.pid },
    { label: 'Invoice ID', value: data.invoice_pid },
    { label: 'Created', value: formatDateTime(data.created_at) },
    { label: 'Updated', value: formatDateTime(data.updated_at) },
  ]
}
