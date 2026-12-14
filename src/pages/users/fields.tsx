import type { ViewField } from '@/components/ViewFields'
import { USER_ROLE_LABELS } from '@/config/constants'
import { formatDate, formatDateTime, personFullName } from '@/utils/formatting'

import { isDriver, isLicenseExpired } from './helpers'
import type { UserProps } from './types'

// The read-only fields for the user View dialog. The driver section only appears for drivers.

export function getUserFields(data: UserProps): ViewField[] {
  const fields: ViewField[] = [
    { label: 'Name', value: personFullName(data) },
    { label: 'Role', value: USER_ROLE_LABELS[data.role] },
    { label: 'Email', value: data.email },
    { label: 'Phone', value: data.phone },
    { label: 'Can Log In', value: data.enabled, type: 'boolean' },
    { label: 'Last Login', value: formatDateTime(data.last_login_at, 'Never') },
  ]
  if (isDriver(data)) {
    fields.push(
      { label: 'License Number', value: data.license_number },
      {
        label: 'License Expires',
        value: data.license_expires_on
          ? `${formatDate(data.license_expires_on)}${isLicenseExpired(data) ? ' (expired)' : ''}`
          : null,
      },
      { label: 'Hire Date', value: formatDate(data.hire_date) }
    )
  }
  fields.push(
    { label: 'ID', value: data.pid },
    { label: 'Created', value: formatDateTime(data.created_at) },
    { label: 'Updated', value: formatDateTime(data.updated_at) }
  )
  return fields
}
