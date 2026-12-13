import type { DecimalString, IsoDate, Pid, Timestamped } from '@/types'

// Mirrors Tank / TankCreate / TankUpdate in docs/openapi.json.

export interface TankProps extends Timestamped {
  pid: Pid
  customer_pid: Pid
  /** Short name, unique per customer ("Main house", "Barn"). */
  label: string
  /** Where the tank is and anything the driver should know about it. */
  description: string | null
  /** Delivery address for this tank; the customer's address is for billing. */
  street_address: string
  town: string
  /** Two-letter state code. */
  state: string
  postal_code: string
  /** Gate codes, dogs, fill pipe location. */
  delivery_instructions: string | null
  capacity_gallons: DecimalString
  /** Average gallons burned per day, used to project the next refill. */
  estimated_daily_usage_gallons: DecimalString | null
  last_delivery_on: IsoDate | null
  enabled: boolean
}

export interface TankCreate {
  customer_pid: Pid
  label: string
  description?: string | null
  street_address: string
  town: string
  state: string
  postal_code: string
  delivery_instructions?: string | null
  /** Defaults to 275.00 on the server. */
  capacity_gallons?: DecimalString | number
  estimated_daily_usage_gallons?: DecimalString | number | null
  last_delivery_on?: IsoDate | null
  enabled?: boolean
}

/** A tank cannot be moved to another customer, so customer_pid is not updatable. */
export interface TankUpdate {
  label?: string | null
  description?: string | null
  street_address?: string | null
  town?: string | null
  state?: string | null
  postal_code?: string | null
  delivery_instructions?: string | null
  capacity_gallons?: DecimalString | number | null
  estimated_daily_usage_gallons?: DecimalString | number | null
  last_delivery_on?: IsoDate | null
  enabled?: boolean | null
}
