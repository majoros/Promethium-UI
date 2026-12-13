import type { ViewField } from '@/components/ViewFields'
import { ORDER_TYPE_LABELS } from '@/config/constants'
import { FALLBACK_MESSAGES } from '@/config/ui'
import {
  customerDisplayName,
  formatAddress,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatGallons,
  formatPricePerGallon,
  personFullName,
} from '@/utils/formatting'

import type { DeliveryOrderProps } from './types'

// The read-only fields for the delivery order View dialog. The response carries the
// resolved customer, tank, driver and truck, so nothing needs a lookup.

const lineTotal = (gallons: string | null, price: string): string | null => {
  if (gallons === null || gallons === '') return null
  const total = Number(gallons) * Number(price)
  return Number.isFinite(total) ? formatCurrency(total) : null
}

export function getDeliveryOrderFields(data: DeliveryOrderProps): ViewField[] {
  const tank = data.tank
  return [
    { label: 'Order Number', value: data.order_number },
    { label: 'Type', value: ORDER_TYPE_LABELS[data.order_type] },
    {
      label: 'Customer',
      value: data.customer ? customerDisplayName(data.customer) : data.customer_pid,
    },
    {
      label: 'Tank',
      value: tank ? `${tank.label} · ${formatAddress(tank)}` : data.tank_pid,
    },
    {
      label: 'Delivery Instructions',
      value: tank?.delivery_instructions,
      size: { xs: 12, sm: 12 },
    },
    {
      label: 'Scheduled On',
      value: formatDate(data.scheduled_on, FALLBACK_MESSAGES.NOT_SCHEDULED),
    },
    {
      label: 'Driver',
      value: personFullName(data.driver) ?? FALLBACK_MESSAGES.UNASSIGNED,
    },
    {
      label: 'Truck',
      value: data.truck
        ? `${data.truck.truck_number} (${formatGallons(data.truck.capacity_gallons)})`
        : FALLBACK_MESSAGES.UNASSIGNED,
    },
    { label: 'Price per Gallon', value: formatPricePerGallon(data.price_per_gallon) },
    { label: 'Requested', value: formatGallons(data.requested_gallons) },
    {
      label: 'Estimated Total',
      value: lineTotal(data.requested_gallons, data.price_per_gallon),
    },
    { label: 'Delivered', value: formatGallons(data.delivered_gallons, '') || null },
    {
      label: 'Delivered Total',
      value: lineTotal(data.delivered_gallons, data.price_per_gallon),
    },
    { label: 'Delivered At', value: formatDateTime(data.delivered_at, '') || null },
    { label: 'Delivery Notes', value: data.delivery_notes, size: { xs: 12, sm: 12 } },
    { label: 'ID', value: data.pid },
    { label: 'Customer ID', value: data.customer_pid },
    { label: 'Tank ID', value: data.tank_pid },
    { label: 'Created', value: formatDateTime(data.created_at) },
    { label: 'Updated', value: formatDateTime(data.updated_at) },
  ]
}
