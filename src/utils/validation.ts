import * as Yup from 'yup'

// Reusable Yup schemas matching the backend's field constraints (docs/openapi.json).
// Compose them in each dialog's validationSchema; keep the messages user-facing.

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const STATE_REGEX = /^[A-Za-z]{2}$/
const POSTAL_CODE_REGEX = /^\d{5}(-\d{4})?$/
const DECIMAL_REGEX = /^-?\d+(\.\d+)?$/

/** A decimal typed into a text field: "", "275", "275.5". Stored as a string like the API wants. */
const decimalString = (label: string) =>
  Yup.string().trim().matches(DECIMAL_REGEX, `${label} must be a number`)

const positiveDecimalString = (label: string) =>
  decimalString(label).test('positive', `${label} must be greater than zero`, (value) =>
    value === undefined || value === '' ? true : Number(value) > 0
  )

const nonNegativeDecimalString = (label: string) =>
  decimalString(label).test('non-negative', `${label} cannot be negative`, (value) =>
    value === undefined || value === '' ? true : Number(value) >= 0
  )

export const yup = {
  pid: Yup.string().matches(UUID_REGEX, 'Must be a valid identifier'),
  requiredPid: (label: string) =>
    Yup.string().required(`${label} is required`).matches(UUID_REGEX, `${label} is invalid`),

  firstName: Yup.string()
    .trim()
    .required('First name is required')
    .max(100, 'First name is too long'),
  lastName: Yup.string().trim().required('Last name is required').max(100, 'Last name is too long'),
  email: Yup.string().trim().email('Enter a valid email address').max(255, 'Email is too long'),
  requiredEmail: Yup.string()
    .trim()
    .required('Email is required')
    .email('Enter a valid email address')
    .max(255, 'Email is too long'),
  phone: Yup.string().trim().max(32, 'Phone number is too long'),

  streetAddress: Yup.string()
    .trim()
    .required('Street address is required')
    .max(255, 'Street address is too long'),
  town: Yup.string().trim().required('Town is required').max(100, 'Town is too long'),
  state: Yup.string()
    .trim()
    .required('State is required')
    .matches(STATE_REGEX, 'Use the two-letter state code'),
  postalCode: Yup.string()
    .trim()
    .required('Postal code is required')
    .matches(POSTAL_CODE_REGEX, 'Enter a ZIP or ZIP+4 code'),

  notes: Yup.string().trim(),

  gallons: positiveDecimalString('Gallons'),
  requiredGallons: positiveDecimalString('Gallons').required('Gallons are required'),
  dailyUsage: nonNegativeDecimalString('Daily usage'),
  money: nonNegativeDecimalString('Amount'),
  requiredMoney: nonNegativeDecimalString('Amount').required('Amount is required'),
  positiveMoney: positiveDecimalString('Amount').required('Amount is required'),
  pricePerGallon: nonNegativeDecimalString('Price per gallon').required('Price is required'),

  paymentTermsDays: Yup.number()
    .integer('Payment terms must be whole days')
    .min(0, 'Payment terms cannot be negative')
    .max(120, 'Payment terms cannot exceed 120 days')
    .nullable(),
  modelYear: Yup.number()
    .integer('Model year must be a whole number')
    .min(1980, 'Model year must be 1980 or later')
    .max(2100, 'Model year is too far in the future')
    .nullable(),

  date: Yup.date().nullable(),
  requiredDate: (label: string) => Yup.date().required(`${label} is required`),
}

export { Yup }
