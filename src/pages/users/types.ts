import type { UserRole } from '@/config/constants'
import type { IsoDate, IsoDateTime, Pid, Timestamped } from '@/types'

// Mirrors User / UserCreate / UserUpdate in docs/openapi.json.

export interface UserProps extends Timestamped {
  pid: Pid
  /** Login email. Unique. */
  email: string
  first_name: string
  last_name: string
  phone: string | null
  role: UserRole
  /** Whether the user may log in. */
  enabled: boolean
  /** Drivers only. */
  license_number: string | null
  /** Drivers only. */
  license_expires_on: IsoDate | null
  /** Drivers only. */
  hire_date: IsoDate | null
  last_login_at: IsoDateTime | null
}

export interface UserCreate {
  email: string
  first_name: string
  last_name: string
  phone?: string | null
  role?: UserRole
  enabled?: boolean
  license_number?: string | null
  license_expires_on?: IsoDate | null
  hire_date?: IsoDate | null
}

export interface UserUpdate {
  email?: string | null
  first_name?: string | null
  last_name?: string | null
  phone?: string | null
  role?: UserRole | null
  enabled?: boolean | null
  license_number?: string | null
  license_expires_on?: IsoDate | null
  hire_date?: IsoDate | null
}
