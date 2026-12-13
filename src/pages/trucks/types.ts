import type { DecimalString, Pid, Timestamped } from '@/types'

// Mirrors Truck / TruckCreate / TruckUpdate in docs/openapi.json.

export interface TruckProps extends Timestamped {
  pid: Pid
  /** Fleet number painted on the truck. Unique. */
  truck_number: string
  /** Unique when set. */
  license_plate: string | null
  make: string | null
  model: string | null
  model_year: number | null
  /** Maximum gallons the truck can carry. */
  capacity_gallons: DecimalString
  /** In service and assignable. */
  enabled: boolean
  notes: string | null
}

export interface TruckCreate {
  truck_number: string
  license_plate?: string | null
  make?: string | null
  model?: string | null
  model_year?: number | null
  capacity_gallons: DecimalString | number
  enabled?: boolean
  notes?: string | null
}

export interface TruckUpdate {
  truck_number?: string | null
  license_plate?: string | null
  make?: string | null
  model?: string | null
  model_year?: number | null
  capacity_gallons?: DecimalString | number | null
  enabled?: boolean | null
  notes?: string | null
}
