import type { MRT_ColumnFiltersState } from 'material-react-table'

import { dayjs } from '@/utils/utils'

// Column filters as the server wants them. MRT's date-range filter holds Dayjs
// objects where the API expects YYYY-MM-DD, and emits [null, null] as soon as the
// filter row is shown, which is no filter at all.

const toServerFilterValue = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map((v) => (dayjs.isDayjs(v) ? (v.isValid() ? v.format('YYYY-MM-DD') : '') : v))
    : value

const isEmptyFilter = (value: unknown): boolean =>
  value === '' ||
  value === null ||
  value === undefined ||
  (Array.isArray(value) && value.every((v) => v === '' || v === null || v === undefined))

export const toServerFilters = (columnFilters: MRT_ColumnFiltersState): MRT_ColumnFiltersState =>
  columnFilters
    .map((filter) => ({ ...filter, value: toServerFilterValue(filter.value) }))
    .filter((filter) => !isEmptyFilter(filter.value))
