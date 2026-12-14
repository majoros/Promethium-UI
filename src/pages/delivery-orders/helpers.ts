import {
  CUSTOMER_TYPE_PRICE_ADJUSTMENT_PER_GALLON,
  ORDER_TYPE_SURCHARGE_PER_GALLON,
} from '@/config/constants'
import type { CustomerProps } from '@/pages/customers/types'

import type { DeliveryOrderProps } from './types'

// Pricing the way the backend bills a completed order: posted price plus the
// order-type surcharge plus the customer-type adjustment, never below zero.

const round2 = (value: number) => Math.round(value * 100) / 100

export function unitPrice(
  order: Pick<DeliveryOrderProps, 'price_per_gallon' | 'order_type'>,
  customer: Pick<CustomerProps, 'customer_type'> | null | undefined
): number {
  const adjustment = customer
    ? CUSTOMER_TYPE_PRICE_ADJUSTMENT_PER_GALLON[customer.customer_type]
    : 0
  const price =
    Number(order.price_per_gallon) + ORDER_TYPE_SURCHARGE_PER_GALLON[order.order_type] + adjustment
  return Math.max(price, 0)
}

/** Delivered gallons (requested if not yet delivered) at the billed unit price. */
export function orderSubtotal(
  order: Pick<
    DeliveryOrderProps,
    'price_per_gallon' | 'order_type' | 'delivered_gallons' | 'requested_gallons'
  >,
  customer: Pick<CustomerProps, 'customer_type'> | null | undefined
): number {
  const gallons = Number(order.delivered_gallons ?? order.requested_gallons)
  return round2(gallons * unitPrice(order, customer))
}
