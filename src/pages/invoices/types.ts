import type { InvoiceStatus } from '@/config/constants'
import type { PaymentProps } from '@/pages/payments/types'
import type { DecimalString, IsoDate, Pid, Timestamped } from '@/types'

// Mirrors Invoice / InvoiceCreate / InvoiceUpdate / InvoiceVoid in docs/openapi.json.

export interface InvoiceProps extends Timestamped {
  pid: Pid
  /** Human-readable, unique. */
  invoice_number: string
  status: InvoiceStatus
  customer_pid: Pid
  /** The delivery order being invoiced, if any. */
  order_pid: Pid | null
  issued_on: IsoDate | null
  /** Defaults to issued_on plus the customer's payment terms. */
  due_on: IsoDate | null
  subtotal: DecimalString
  tax: DecimalString
  /** Subtotal plus tax. */
  total: DecimalString
  /** Printed on the invoice. */
  notes: string | null
  /** Payments applied, when the endpoint includes them (GET invoice does). */
  payments: PaymentProps[]
}

export interface InvoiceCreate {
  customer_pid: Pid
  order_pid?: Pid | null
  issued_on?: IsoDate | null
  due_on?: IsoDate | null
  subtotal: DecimalString | number
  tax?: DecimalString | number
  notes?: string | null
}

/** Amounts can only change before any payment is recorded. */
export interface InvoiceUpdate {
  status?: InvoiceStatus | null
  due_on?: IsoDate | null
  subtotal?: DecimalString | number | null
  tax?: DecimalString | number | null
  notes?: string | null
}

export interface InvoiceVoid {
  reason?: string | null
}
