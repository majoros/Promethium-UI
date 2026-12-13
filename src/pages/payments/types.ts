import type { PaymentMethod } from '@/config/constants'
import type { DecimalString, IsoDate, Pid, Timestamped } from '@/types'

// Mirrors Payment / PaymentCreate / PaymentUpdate in docs/openapi.json.

export interface PaymentProps extends Timestamped {
  pid: Pid
  invoice_pid: Pid
  amount: DecimalString
  method: PaymentMethod
  /** Date received. */
  paid_on: IsoDate | null
  /** Check number, card authorization or transaction reference. */
  reference: string | null
  notes: string | null
  recorded_by_pid: Pid | null
}

export interface PaymentCreate {
  invoice_pid: Pid
  amount: DecimalString | number
  method: PaymentMethod
  /** Defaults to today. */
  paid_on?: IsoDate | null
  reference?: string | null
  notes?: string | null
}

export interface PaymentUpdate {
  amount?: DecimalString | number | null
  method?: PaymentMethod | null
  paid_on?: IsoDate | null
  reference?: string | null
  notes?: string | null
}
