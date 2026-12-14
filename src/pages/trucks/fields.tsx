import type { ViewField } from '@/components/ViewFields'
import { formatDateTime, formatGallons } from '@/utils/formatting'

import type { TruckProps } from './types'

// The read-only fields for the truck View dialog.

export const truckDescription = (truck: TruckProps): string | null => {
  const parts = [truck.model_year, truck.make, truck.model].filter(Boolean)
  return parts.length ? parts.join(' ') : null
}

export function getTruckFields(data: TruckProps): ViewField[] {
  return [
    { label: 'Truck Number', value: data.truck_number },
    { label: 'License Plate', value: data.license_plate },
    { label: 'Make', value: data.make },
    { label: 'Model', value: data.model },
    { label: 'Model Year', value: data.model_year },
    { label: 'Capacity', value: formatGallons(data.capacity_gallons) },
    { label: 'In Service', value: data.enabled, type: 'boolean' },
    { label: 'Notes', value: data.notes, size: { xs: 12, sm: 12 } },
    { label: 'ID', value: data.pid },
    { label: 'Created', value: formatDateTime(data.created_at) },
    { label: 'Updated', value: formatDateTime(data.updated_at) },
  ]
}
