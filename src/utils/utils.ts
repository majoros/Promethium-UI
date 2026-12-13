import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import relativeTime from 'dayjs/plugin/relativeTime'
import utc from 'dayjs/plugin/utc'
import type { FormikProps, FormikTouched } from 'formik'

dayjs.extend(utc)
dayjs.extend(duration)
dayjs.extend(relativeTime)

// One configured dayjs for the whole app; import it from here, not from 'dayjs'.
export { dayjs }
export type { Dayjs }

// Objects

/** Flattens nested objects to dotted keys ("customer.town"); arrays are JSON strings. Used by CSV export. */
export const flattenObject = (
  obj: Record<string, unknown>,
  prefix = ''
): Record<string, string | number | boolean | null | undefined> =>
  Object.keys(obj).reduce(
    (acc, key) => {
      const value = obj[key]
      const newKey = prefix ? `${prefix}.${key}` : key

      if (value === null || value === undefined) {
        acc[newKey] = value
        return acc
      }
      if (Array.isArray(value)) {
        acc[newKey] = JSON.stringify(value)
        return acc
      }
      if (typeof value === 'object' && !(value instanceof Date)) {
        Object.assign(acc, flattenObject(value as Record<string, unknown>, newKey))
        return acc
      }
      acc[newKey] = value as string | number | boolean
      return acc
    },
    {} as Record<string, string | number | boolean | null | undefined>
  )

/** Drops undefined values so a PATCH only sends the fields that were set. */
export function compactPayload<T extends Record<string, unknown>>(payload: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  ) as Partial<T>
}

// Forms

// Helper text for a form field: the error when touched and invalid, else the default.
// The default falls back to a single space rather than '' so the helper line always has
// height and the field does not jump when an error appears.
export function getFieldHelperText(
  touched: boolean,
  error: string | undefined,
  defaultText?: string
): string {
  if (touched && error) return error
  if (defaultText === undefined) return ' '
  return defaultText
}

export function getFieldError(touched: unknown, error: unknown): boolean | undefined {
  return touched ? Boolean(error) : undefined
}

export const immutableFieldNote = (fieldName: string): string =>
  `${fieldName} cannot be changed after creation`

// Helper text for a field that is read-only once the object exists.
export function getImmutableFieldHelperText(
  fieldName: string,
  isEdit: boolean,
  touched: boolean,
  error: string | undefined
): string {
  if (isEdit) return immutableFieldNote(fieldName)
  if (touched && error) return error
  return fieldName
}

// Touches every field before submitting so all validation errors show at once.
export async function submitFormWithValidation<T extends object>(
  formik: FormikProps<T>
): Promise<void> {
  const allFields = Object.keys(formik.values) as Array<keyof T>
  const touchedFields = allFields.reduce(
    (res, field) => ({ ...res, [field]: true }),
    {} as FormikTouched<T>
  )
  await formik.setTouched(touchedFields, true)
  formik.handleSubmit()
}
