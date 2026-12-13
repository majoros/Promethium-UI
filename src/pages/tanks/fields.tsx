import type { ViewField } from '@/components/ViewFields'
import type { CustomerProps } from '@/pages/customers/types'
import {
  customerDisplayName,
  formatAddress,
  formatDate,
  formatDateTime,
  formatGallons,
} from '@/utils/formatting'

import type { TankProps } from './types'

// The read-only fields for the tank View dialog. The customer comes from the
// lookup in useCustomerOptions because the tank response only carries customer_pid.

export function getTankFields(data: TankProps, customer?: CustomerProps): ViewField[] {
  const dailyUsage = data.estimated_daily_usage_gallons
  return [
    { label: 'Customer', value: customer ? customerDisplayName(customer) : data.customer_pid },
    { label: 'Label', value: data.label },
    { label: 'Description', value: data.description, size: { xs: 12, sm: 12 } },
    { label: 'Delivery Address', value: formatAddress(data), size: { xs: 12, sm: 12 } },
    {
      label: 'Delivery Instructions',
      value: data.delivery_instructions,
      size: { xs: 12, sm: 12 },
    },
    { label: 'Capacity', value: formatGallons(data.capacity_gallons) },
    {
      label: 'Estimated Daily Usage',
      value: dailyUsage ? `${formatGallons(dailyUsage)} / day` : null,
    },
    { label: 'Last Delivery', value: formatDate(data.last_delivery_on) },
    { label: 'Enabled', value: data.enabled, type: 'boolean' },
    { label: 'ID', value: data.pid },
    { label: 'Customer ID', value: data.customer_pid },
    { label: 'Created', value: formatDateTime(data.created_at) },
    { label: 'Updated', value: formatDateTime(data.updated_at) },
  ]
}
