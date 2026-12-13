import type { SiteProps } from '@/types'

// Backend endpoint paths, relative to the site's api_path (/api/v1). Grouped by
// router tag the way docs/openapi.json lists them. Single-object endpoints take
// ?pid=, list endpoints take the PaginatedQueryParams.

export const API_ENDPOINTS = {
  users: {
    one: '/users/user',
    byEmail: '/users/user/by_email',
    list: '/users/users',
    drivers: '/users/drivers',
  },
  customers: {
    one: '/customers/customer',
    byEmail: '/customers/customer/by_email',
    list: '/customers/customers',
    byType: '/customers/customers/by_type',
    byTown: '/customers/customers/by_town',
  },
  tanks: {
    one: '/tanks/tank',
    list: '/tanks/tanks',
    byCustomer: '/tanks/tanks/by_customer',
    dueForRefill: '/tanks/tanks/due_for_refill',
  },
  trucks: {
    one: '/trucks/truck',
    byNumber: '/trucks/truck/by_number',
    list: '/trucks/trucks',
    active: '/trucks/trucks/active',
  },
  deliveryOrders: {
    one: '/delivery-orders/delivery-order',
    byNumber: '/delivery-orders/delivery-order/by_number',
    list: '/delivery-orders/delivery-orders',
    byCustomer: '/delivery-orders/delivery-orders/by_customer',
    byDriver: '/delivery-orders/delivery-orders/by_driver',
    scheduled: '/delivery-orders/delivery-orders/scheduled',
    delivered: '/delivery-orders/delivery-orders/delivered',
    schedule: '/delivery-orders/delivery-order/schedule',
    dispatch: '/delivery-orders/delivery-order/dispatch',
    complete: '/delivery-orders/delivery-order/complete',
    cancel: '/delivery-orders/delivery-order/cancel',
  },
  invoices: {
    one: '/invoices/invoice',
    byNumber: '/invoices/invoice/by_number',
    byOrder: '/invoices/invoice/by_order',
    list: '/invoices/invoices',
    byCustomer: '/invoices/invoices/by_customer',
    open: '/invoices/invoices/open',
    overdue: '/invoices/invoices/overdue',
    void: '/invoices/invoice/void',
  },
  payments: {
    one: '/payments/payment',
    list: '/payments/payments',
    byInvoice: '/payments/payments/by_invoice',
    received: '/payments/payments/received',
  },
  reports: {
    deliveries: '/reports/deliveries',
    driverActivity: '/reports/driver_activity',
    receivables: '/reports/receivables',
    refillProjection: '/reports/refill_projection',
  },
  health: '/health',
} as const

export type QueryParamValue = string | number | boolean | null | undefined

/**
 * Absolute URL for an endpoint path, with query params. Null and undefined
 * params are left out, so optional filters can be passed straight through.
 */
export function buildApiUrl(
  site: SiteProps,
  path: string,
  params?: Record<string, QueryParamValue>
): string {
  const url = new URL(`${site.api_path}${path}`, site.base_url)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) url.searchParams.set(key, String(value))
    })
  }
  return url.href
}
