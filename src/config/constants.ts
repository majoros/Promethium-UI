import type { ReactNode } from 'react'

// Enums
//
// The backend's OpenAPI enums, as const objects rather than TS enums because the
// project compiles with erasableSyntaxOnly. Names match the schema titles so a
// backend change is easy to find.

export const UserRoles = {
  ADMIN: 'ADMIN',
  DISPATCHER: 'DISPATCHER',
  DRIVER: 'DRIVER',
} as const
export type UserRole = (typeof UserRoles)[keyof typeof UserRoles]

export const CustomerTypes = {
  RESIDENTIAL: 'RESIDENTIAL',
  COMMERCIAL: 'COMMERCIAL',
} as const
export type CustomerType = (typeof CustomerTypes)[keyof typeof CustomerTypes]

export const OrderTypes = {
  AUTOMATIC: 'AUTOMATIC',
  WILL_CALL: 'WILL_CALL',
  EMERGENCY: 'EMERGENCY',
} as const
export type OrderType = (typeof OrderTypes)[keyof typeof OrderTypes]

export const OrderStatuses = {
  PENDING: 'PENDING',
  SCHEDULED: 'SCHEDULED',
  DISPATCHED: 'DISPATCHED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const
export type OrderStatus = (typeof OrderStatuses)[keyof typeof OrderStatuses]

export const InvoiceStatuses = {
  OPEN: 'OPEN',
  PARTIAL: 'PARTIAL',
  PAID: 'PAID',
  VOID: 'VOID',
} as const
export type InvoiceStatus = (typeof InvoiceStatuses)[keyof typeof InvoiceStatuses]

export const PaymentMethods = {
  CASH: 'CASH',
  CHECK: 'CHECK',
  CREDIT_CARD: 'CREDIT_CARD',
  ACH: 'ACH',
} as const
export type PaymentMethod = (typeof PaymentMethods)[keyof typeof PaymentMethods]

export const ReportPeriods = {
  DAY: 'DAY',
  WEEK: 'WEEK',
  MONTH: 'MONTH',
} as const
export type ReportPeriod = (typeof ReportPeriods)[keyof typeof ReportPeriods]

// Pricing
//
// Mirrors the per-gallon rules in the backend (managers/delivery_orders.py OrderRules and
// managers/customers.py CustomerRules). Only used to prefill an invoice subtotal the way
// completing the order would have; the server remains the source of truth.

export const ORDER_TYPE_SURCHARGE_PER_GALLON: Record<OrderType, number> = {
  AUTOMATIC: 0,
  WILL_CALL: 0,
  EMERGENCY: 0.5,
}

export const CUSTOMER_TYPE_PRICE_ADJUSTMENT_PER_GALLON: Record<CustomerType, number> = {
  RESIDENTIAL: 0,
  COMMERCIAL: -0.05,
}

// Labels

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Admin',
  DISPATCHER: 'Dispatcher',
  DRIVER: 'Driver',
}

export const CUSTOMER_TYPE_LABELS: Record<CustomerType, string> = {
  RESIDENTIAL: 'Residential',
  COMMERCIAL: 'Commercial',
}

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  AUTOMATIC: 'Automatic',
  WILL_CALL: 'Will Call',
  EMERGENCY: 'Emergency',
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  SCHEDULED: 'Scheduled',
  DISPATCHED: 'Dispatched',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  OPEN: 'Open',
  PARTIAL: 'Partially Paid',
  PAID: 'Paid',
  VOID: 'Void',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Cash',
  CHECK: 'Check',
  CREDIT_CARD: 'Credit Card',
  ACH: 'ACH',
}

export const REPORT_PERIOD_LABELS: Record<ReportPeriod, string> = {
  DAY: 'Day',
  WEEK: 'Week',
  MONTH: 'Month',
}

// Lifecycle helpers (mirror the rules in the endpoint descriptions)

/** Orders that have not been delivered or cancelled. */
export const OPEN_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set<OrderStatus>([
  OrderStatuses.PENDING,
  OrderStatuses.SCHEDULED,
  OrderStatuses.DISPATCHED,
])

/** The backend only deletes PENDING or CANCELLED orders. */
export const DELETABLE_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set<OrderStatus>([
  OrderStatuses.PENDING,
  OrderStatuses.CANCELLED,
])

/** Invoices that still carry a balance. */
export const OPEN_INVOICE_STATUSES: ReadonlySet<InvoiceStatus> = new Set<InvoiceStatus>([
  InvoiceStatuses.OPEN,
  InvoiceStatuses.PARTIAL,
])

export const isOpenOrder = (status: OrderStatus): boolean => OPEN_ORDER_STATUSES.has(status)
export const isDeletableOrder = (status: OrderStatus): boolean =>
  DELETABLE_ORDER_STATUSES.has(status)
export const isOpenInvoice = (status: InvoiceStatus): boolean => OPEN_INVOICE_STATUSES.has(status)

// Objects

export const ObjectTypes = {
  USER: 'USER',
  CUSTOMER: 'CUSTOMER',
  TANK: 'TANK',
  TRUCK: 'TRUCK',
  DELIVERY_ORDER: 'DELIVERY_ORDER',
  INVOICE: 'INVOICE',
  PAYMENT: 'PAYMENT',
} as const
export type ObjectType = (typeof ObjectTypes)[keyof typeof ObjectTypes]

/** Singular display names, used in dialog titles and snackbars ("Customer created"). */
export const OBJECT_LABELS: Record<ObjectType, string> = {
  USER: 'User',
  CUSTOMER: 'Customer',
  TANK: 'Tank',
  TRUCK: 'Truck',
  DELIVERY_ORDER: 'Delivery Order',
  INVOICE: 'Invoice',
  PAYMENT: 'Payment',
}

// UI action configuration (RowActions and friends)

export type ChipColor =
  'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'

export interface ActionConfig {
  show?: boolean
  disabled?: boolean
  disabledMessage?: string
}

export interface MoreAction {
  label: string
  icon?: ReactNode
  handler: () => void
  disabled?: boolean
  disabledMessage?: string
}
