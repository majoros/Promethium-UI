import { UserRoles } from '@/config/constants'
import { dayjs } from '@/utils/utils'

import type { UserProps } from './types'

export const isDriver = (user: Pick<UserProps, 'role'>): boolean => user.role === UserRoles.DRIVER

/** A driver whose license expiration date has passed. */
export const isLicenseExpired = (user: UserProps): boolean =>
  isDriver(user) &&
  user.license_expires_on !== null &&
  dayjs(user.license_expires_on).isBefore(dayjs(), 'day')

/** A driver whose license expires within the next 30 days. */
export const isLicenseExpiringSoon = (user: UserProps): boolean =>
  isDriver(user) &&
  user.license_expires_on !== null &&
  !isLicenseExpired(user) &&
  dayjs(user.license_expires_on).isBefore(dayjs().add(30, 'day'), 'day')
