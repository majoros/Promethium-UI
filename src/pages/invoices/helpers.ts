import type { InvoiceStatus } from '@/config/constants'
import { InvoiceStatuses, isOpenInvoice } from '@/config/constants'
import { dayjs } from '@/utils/utils'

import type { InvoiceProps } from './types'

// Balance arithmetic mirroring InvoiceFactory in the backend. The API returns an
// invoice with its payments, so the amounts can be derived client-side.

const round2 = (value: number): number => Math.round(value * 100) / 100

export const amountPaid = (invoice: Pick<InvoiceProps, 'payments'>): number =>
  round2((invoice.payments ?? []).reduce((sum, payment) => sum + Number(payment.amount), 0))

export const balanceDue = (invoice: Pick<InvoiceProps, 'status' | 'total' | 'payments'>): number =>
  invoice.status === InvoiceStatuses.VOID
    ? 0
    : Math.max(round2(Number(invoice.total) - amountPaid(invoice)), 0)

export const hasPayments = (invoice: Pick<InvoiceProps, 'payments'>): boolean =>
  (invoice.payments ?? []).length > 0

/** Open or partially paid, with a due date before today. */
export const isOverdue = (invoice: Pick<InvoiceProps, 'status' | 'due_on'>): boolean =>
  isOpenInvoice(invoice.status) &&
  invoice.due_on !== null &&
  dayjs(invoice.due_on).isBefore(dayjs(), 'day')

/** The server refuses to void a paid invoice or one with payments on file. */
export const canVoid = (invoice: Pick<InvoiceProps, 'status' | 'payments'>): boolean =>
  invoice.status !== InvoiceStatuses.PAID &&
  invoice.status !== InvoiceStatuses.VOID &&
  !hasPayments(invoice)

/** Amounts (subtotal, tax) can change only before any payment is applied. */
export const canEditAmounts = (invoice: Pick<InvoiceProps, 'status' | 'payments'>): boolean =>
  invoice.status !== InvoiceStatuses.VOID && !hasPayments(invoice)

export const canTakePayment = (status: InvoiceStatus): boolean => isOpenInvoice(status)
