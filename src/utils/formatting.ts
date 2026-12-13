import type { CustomerType } from '@/config/constants'
import { CustomerTypes } from '@/config/constants'
import {
  CURRENCY,
  DATETIME_DISPLAY_FORMAT,
  DATE_DISPLAY_FORMAT,
  FALLBACK_MESSAGES,
  LOCALE,
} from '@/config/ui'
import type { DecimalString, IsoDate, IsoDateTime } from '@/types'
import { dayjs } from '@/utils/utils'

// Numbers
//
// The API serializes every decimal as a string ("275.00"). These helpers accept the
// string, a number, or nothing, and render a fallback for nothing.

type Numeric = DecimalString | number | null | undefined

const toNumber = (value: Numeric): number | null => {
  if (value === null || value === undefined || value === '') return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const currencyFormatter = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY })
const gallonsFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})
const integerFormatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })

export const formatCurrency = (
  value: Numeric,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE
): string => {
  const n = toNumber(value)
  return n === null ? fallback : currencyFormatter.format(n)
}

/** "275.0 gal" */
export const formatGallons = (
  value: Numeric,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE
): string => {
  const n = toNumber(value)
  return n === null ? fallback : `${gallonsFormatter.format(n)} gal`
}

/** "$3.499 /gal" with the extra precision oil prices carry. */
export const formatPricePerGallon = (
  value: Numeric,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE
): string => {
  const n = toNumber(value)
  if (n === null) return fallback
  return `${new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  }).format(n)} /gal`
}

export const formatInteger = (
  value: Numeric,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE
): string => {
  const n = toNumber(value)
  return n === null ? fallback : integerFormatter.format(n)
}

// Dates

export const formatDate = (
  value: IsoDate | IsoDateTime | Date | null | undefined,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE
): string => {
  if (!value) return fallback
  const d = dayjs(value)
  return d.isValid() ? d.format(DATE_DISPLAY_FORMAT) : fallback
}

/** UTC timestamps from the API shown in the browser's local time. */
export const formatDateTime = (
  value: IsoDateTime | Date | null | undefined,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE
): string => {
  if (!value) return fallback
  const d = dayjs.utc(value).local()
  return d.isValid() ? d.format(DATETIME_DISPLAY_FORMAT) : fallback
}

/** "in 3 days", "2 hours ago" */
export const formatRelative = (
  value: IsoDate | IsoDateTime | Date | null | undefined,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE
): string => {
  if (!value) return fallback
  const d = dayjs(value)
  return d.isValid() ? d.fromNow() : fallback
}

// People and places

interface NamedPerson {
  first_name?: string | null
  last_name?: string | null
}

/** "First Last", or null when both parts are missing. */
export const personFullName = (person: NamedPerson | null | undefined): string | null => {
  if (!person) return null
  const full = [person.first_name, person.last_name].filter(Boolean).join(' ')
  return full || null
}

interface NamedCustomer extends NamedPerson {
  customer_type?: CustomerType | null
  business_name?: string | null
}

/** Business name for commercial accounts, otherwise the contact's name (the backend's rule for reports). */
export const customerDisplayName = (
  customer: NamedCustomer | null | undefined,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE
): string => {
  if (!customer) return fallback
  if (customer.customer_type === CustomerTypes.COMMERCIAL && customer.business_name) {
    return customer.business_name
  }
  return personFullName(customer) ?? fallback
}

interface Address {
  street_address?: string | null
  town?: string | null
  state?: string | null
  postal_code?: string | null
}

/** "12 Main St, Springfield, MA 01101" */
export const formatAddress = (
  address: Address | null | undefined,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE
): string => {
  if (!address) return fallback
  const line2 = [address.town, [address.state, address.postal_code].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ')
  const full = [address.street_address, line2].filter(Boolean).join(', ')
  return full || fallback
}

/** Initials for an avatar: "CM" from a name, one letter when there is only one part. */
export const getInitials = (person: NamedPerson | null | undefined): string => {
  const parts = [person?.first_name, person?.last_name].filter(Boolean) as string[]
  return parts.map((part) => part.charAt(0).toUpperCase()).join('')
}
