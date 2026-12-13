import type { CustomerType } from '@/config/constants'
import type { TankProps } from '@/pages/tanks/types'
import type { Pid, Timestamped } from '@/types'

// Mirrors Customer / CustomerCreate / CustomerUpdate in docs/openapi.json.

export interface CustomerProps extends Timestamped {
  pid: Pid
  customer_type: CustomerType
  /** For commercial accounts, the primary contact. */
  first_name: string
  last_name: string
  email: string | null
  phone: string | null
  /** Billing / mailing address. Delivery addresses are on tanks. */
  street_address: string
  town: string
  /** Two-letter state code. */
  state: string
  postal_code: string
  notes: string | null
  /** Commercial accounts only. */
  business_name: string | null
  /** Commercial accounts only. */
  tax_id: string | null
  /** Net payment terms in days. Commercial accounts only. */
  payment_terms_days: number | null
  /** Whether a PO number must accompany each order. Commercial accounts only. */
  purchase_order_required: boolean
  enabled: boolean
  /** The customer's tanks, when the endpoint includes them (GET customer does). */
  tanks: TankProps[]
}

export interface CustomerCreate {
  customer_type?: CustomerType
  first_name: string
  last_name: string
  email?: string | null
  phone?: string | null
  street_address: string
  town: string
  state: string
  postal_code: string
  notes?: string | null
  business_name?: string | null
  tax_id?: string | null
  payment_terms_days?: number | null
  purchase_order_required?: boolean
  enabled?: boolean
}

export interface CustomerUpdate {
  customer_type?: CustomerType | null
  first_name?: string | null
  last_name?: string | null
  email?: string | null
  phone?: string | null
  street_address?: string | null
  town?: string | null
  state?: string | null
  postal_code?: string | null
  notes?: string | null
  business_name?: string | null
  tax_id?: string | null
  payment_terms_days?: number | null
  purchase_order_required?: boolean | null
  enabled?: boolean | null
}
