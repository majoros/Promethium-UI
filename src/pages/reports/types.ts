import type { CustomerType, ReportPeriod } from '@/config/constants'
import type { DecimalString, IsoDate, IsoDateTime, Pid } from '@/types'

// Mirrors the report schemas in docs/openapi.json. Reports are read-only and
// return a single object (not a paginated list), with their rows inside.

/** Figures shared by every delivery report and row. */
export interface DeliveryTotals {
  deliveries: number
  emergency_deliveries: number
  gallons: DecimalString
  /** Delivered gallons at each order's unit price, before tax. */
  sales_amount: DecimalString
}

export interface DeliveryPeriodRow extends DeliveryTotals {
  period_start: IsoDate
  period_end: IsoDate
}

export interface DeliveriesReport extends DeliveryTotals {
  generated_at: IsoDateTime
  start_on: IsoDate
  end_on: IsoDate
  group_by: ReportPeriod
  /** One row per period that had at least one delivery, oldest first. */
  rows: DeliveryPeriodRow[]
}

export interface DriverActivityRow extends DeliveryTotals {
  /** Null when the order no longer has a driver. */
  driver_pid: Pid | null
  driver_name: string
  average_gallons: DecimalString
}

export interface DriverActivityReport extends DeliveryTotals {
  generated_at: IsoDateTime
  start_on: IsoDate
  end_on: IsoDate
  /** One row per driver, most gallons first. */
  rows: DriverActivityRow[]
}

export interface ReceivablesAging {
  current: DecimalString
  days_1_30: DecimalString
  days_31_60: DecimalString
  over_60: DecimalString
}

export interface ReceivablesRow {
  customer_pid: Pid
  /** Business name for commercial accounts, otherwise the contact's name. */
  customer_name: string
  customer_type: CustomerType
  open_invoices: number
  invoiced_total: DecimalString
  amount_paid: DecimalString
  balance_due: DecimalString
  overdue_balance: DecimalString
  oldest_due_on: IsoDate | null
}

export interface ReceivablesReport {
  generated_at: IsoDateTime
  as_of: IsoDate
  customers: number
  open_invoices: number
  balance_due: DecimalString
  overdue_balance: DecimalString
  aging: ReceivablesAging
  /** One row per customer with a balance, largest first. */
  rows: ReceivablesRow[]
}

export interface RefillProjectionRow {
  tank_pid: Pid
  customer_pid: Pid
  customer_name: string
  tank_label: string
  street_address: string
  town: string
  capacity_gallons: DecimalString
  estimated_daily_usage_gallons: DecimalString
  last_delivery_on: IsoDate
  refill_due_on: IsoDate
  /** Negative when overdue. */
  days_until_due: number
  /** Consumed since the last delivery, capped at capacity. */
  estimated_gallons_needed: DecimalString
  /** An order already pending, scheduled or dispatched for this tank, if any. */
  open_order_number: string | null
}

export interface RefillProjectionReport {
  generated_at: IsoDateTime
  as_of: IsoDate
  within_days: number
  tanks: number
  tanks_without_order: number
  estimated_gallons_needed: DecimalString
  /** One row per due tank, soonest first. */
  rows: RefillProjectionRow[]
}

// Query params

export interface DateRangeParams {
  start_on?: IsoDate | null
  end_on?: IsoDate | null
}

export interface DeliveriesReportParams extends DateRangeParams {
  group_by?: ReportPeriod
}

export interface AsOfParams {
  as_of?: IsoDate | null
}

export interface RefillProjectionParams extends AsOfParams {
  /** 0 to 365, default 14. */
  within_days?: number
}
