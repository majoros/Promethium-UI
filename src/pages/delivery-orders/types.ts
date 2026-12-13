import type { OrderStatus, OrderType } from '@/config/constants'
import type { CustomerProps } from '@/pages/customers/types'
import type { TankProps } from '@/pages/tanks/types'
import type { TruckProps } from '@/pages/trucks/types'
import type { UserProps } from '@/pages/users/types'
import type { DecimalString, IsoDate, IsoDateTime, Pid, Timestamped } from '@/types'

// Mirrors DeliveryOrder and its payloads in docs/openapi.json.
//
// Status changes do not go through PATCH: schedule, dispatch, complete and cancel
// are their own POST endpoints (API_ENDPOINTS.deliveryOrders.*).

export interface DeliveryOrderProps extends Timestamped {
  pid: Pid
  /** Human-readable, unique. */
  order_number: string
  status: OrderStatus
  /** Automatic (office scheduled), will-call (customer requested) or emergency. */
  order_type: OrderType
  customer_pid: Pid
  /** Must belong to the customer. */
  tank_pid: Pid
  driver_pid: Pid | null
  truck_pid: Pid | null
  created_by_pid: Pid | null
  /** Gallons requested or projected. */
  requested_gallons: DecimalString
  /** Posted price per gallon when the order was placed. */
  price_per_gallon: DecimalString
  scheduled_on: IsoDate | null
  /** Notes for or from the driver. */
  delivery_notes: string | null
  /** Set once DELIVERED. */
  delivered_gallons: DecimalString | null
  delivered_at: IsoDateTime | null
  /** Resolved relations, when the endpoint includes them (GET delivery-order does). */
  customer: CustomerProps | null
  tank: TankProps | null
  driver: UserProps | null
  truck: TruckProps | null
}

export interface DeliveryOrderCreate {
  order_type?: OrderType
  customer_pid: Pid
  tank_pid: Pid
  driver_pid?: Pid | null
  truck_pid?: Pid | null
  requested_gallons: DecimalString | number
  price_per_gallon: DecimalString | number
  scheduled_on?: IsoDate | null
  delivery_notes?: string | null
}

export interface DeliveryOrderUpdate {
  order_type?: OrderType | null
  status?: OrderStatus | null
  tank_pid?: Pid | null
  driver_pid?: Pid | null
  truck_pid?: Pid | null
  requested_gallons?: DecimalString | number | null
  delivered_gallons?: DecimalString | number | null
  price_per_gallon?: DecimalString | number | null
  scheduled_on?: IsoDate | null
  delivered_at?: IsoDateTime | null
  delivery_notes?: string | null
}

/** Assign a day, driver and truck. PENDING -> SCHEDULED, or re-plans a SCHEDULED order. */
export interface DeliveryOrderSchedule {
  scheduled_on: IsoDate
  driver_pid: Pid
  truck_pid: Pid
}

/** Record what was delivered. DISPATCHED -> DELIVERED; updates the tank and raises the invoice. */
export interface DeliveryOrderComplete {
  delivered_gallons: DecimalString | number
  /** Defaults to now. */
  delivered_at?: IsoDateTime | null
  delivery_notes?: string | null
  /** Defaults to true. */
  create_invoice?: boolean
}

export interface DeliveryOrderCancel {
  reason?: string | null
}
