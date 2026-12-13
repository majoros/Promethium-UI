import type { OrderStatus, OrderType } from '@/config/constants'
import type { CustomerProps } from '@/pages/customers/types'
import type { TankProps } from '@/pages/tanks/types'
import type { TruckProps } from '@/pages/trucks/types'
import type { UserProps } from '@/pages/users/types'
import type { DecimalString, IsoDate, IsoDateTime, Pid, Timestamped } from '@/types'

// Mirrors DeliveryOrder and its payload schemas in docs/openapi.json. The list and
// single-object endpoints include the resolved customer, tank, driver and truck.

export interface DeliveryOrderProps extends Timestamped {
  pid: Pid
  /** Human-readable order number, e.g. ORD-20261212-0C2567. Unique. */
  order_number: string
  order_type: OrderType
  status: OrderStatus
  customer_pid: Pid
  tank_pid: Pid
  driver_pid: Pid | null
  truck_pid: Pid | null
  created_by_pid: Pid | null
  /** Gallons requested or projected for this delivery. */
  requested_gallons: DecimalString
  /** Gallons actually delivered, once completed. */
  delivered_gallons: DecimalString | null
  /** Posted price per gallon when the order was placed. */
  price_per_gallon: DecimalString
  scheduled_on: IsoDate | null
  delivered_at: IsoDateTime | null
  /** Notes for or from the driver. Cancellation reasons are appended here. */
  delivery_notes: string | null
  customer: CustomerProps | null
  tank: TankProps | null
  driver: UserProps | null
  truck: TruckProps | null
}

export interface DeliveryOrderCreate {
  /** Defaults to WILL_CALL on the server. */
  order_type?: OrderType
  customer_pid: Pid
  /** Must belong to the customer. */
  tank_pid: Pid
  driver_pid?: Pid | null
  truck_pid?: Pid | null
  requested_gallons: DecimalString | number
  price_per_gallon: DecimalString | number
  scheduled_on?: IsoDate | null
  delivery_notes?: string | null
}

/**
 * Edits to an open order. Status, delivered_gallons and delivered_at are in the
 * schema but the server rejects them here: use the lifecycle endpoints instead.
 */
export interface DeliveryOrderUpdate {
  order_type?: OrderType | null
  tank_pid?: Pid | null
  driver_pid?: Pid | null
  truck_pid?: Pid | null
  requested_gallons?: DecimalString | number | null
  price_per_gallon?: DecimalString | number | null
  scheduled_on?: IsoDate | null
  delivery_notes?: string | null
}

export interface DeliveryOrderSchedule {
  scheduled_on: IsoDate
  driver_pid: Pid
  truck_pid: Pid
}

export interface DeliveryOrderComplete {
  delivered_gallons: DecimalString | number
  /** Defaults to now on the server. */
  delivered_at?: IsoDateTime | null
  delivery_notes?: string | null
  /** Raise the invoice from the delivered gallons. Defaults to true. */
  create_invoice?: boolean
}

export interface DeliveryOrderCancel {
  reason?: string | null
}
