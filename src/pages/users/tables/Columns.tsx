import { Typography } from '@mui/material'
import type { MRT_ColumnDef } from 'material-react-table'

import { EnabledStatusChip, UserRoleChip } from '@/components/Chip'
import { CellContent } from '@/components/table/CellContent'
import { USER_ROLE_LABELS, UserRoles } from '@/config/constants'
import type { UserProps } from '@/pages/users/types'
import { formatDate, formatDateTime, personFullName } from '@/utils/formatting'

import { isLicenseExpired, isLicenseExpiringSoon } from '../helpers'

// Column ids are the backend model's column names: the server sorts and filters by them.
// The name column sorts and filters on last_name.

const ENABLED_OPTIONS = [
  { label: 'Enabled', value: 'true' },
  { label: 'Disabled', value: 'false' },
]

const ROLE_OPTIONS = Object.values(UserRoles).map((role) => ({
  label: USER_ROLE_LABELS[role],
  value: role,
}))

export const getUsersColumns = (): MRT_ColumnDef<UserProps>[] => [
  {
    accessorKey: 'last_name',
    header: 'Name',
    size: 180,
    Cell: ({ row }) => <CellContent text={personFullName(row.original)} />,
  },
  {
    accessorKey: 'role',
    header: 'Role',
    size: 130,
    filterVariant: 'select',
    filterSelectOptions: ROLE_OPTIONS,
    Cell: ({ row }) => <UserRoleChip role={row.original.role} />,
  },
  {
    accessorKey: 'email',
    header: 'Email',
    size: 220,
    Cell: ({ row }) => <CellContent text={row.original.email} copyable />,
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    size: 140,
    Cell: ({ row }) => <CellContent text={row.original.phone} copyable fallback='' />,
  },
  {
    accessorKey: 'license_expires_on',
    header: 'License Expires',
    size: 150,
    filterVariant: 'date-range',
    Cell: ({ row }) => {
      const user = row.original
      if (!user.license_expires_on) return <CellContent text='' fallback='' />
      const expired = isLicenseExpired(user)
      const soon = isLicenseExpiringSoon(user)
      return (
        <Typography
          variant='body2'
          color={expired ? 'error' : soon ? 'warning.main' : undefined}
          fontWeight={expired || soon ? 600 : undefined}
        >
          {formatDate(user.license_expires_on)}
        </Typography>
      )
    },
  },
  {
    accessorKey: 'hire_date',
    header: 'Hire Date',
    size: 130,
    filterVariant: 'date-range',
    Cell: ({ row }) => <CellContent text={formatDate(row.original.hire_date, '')} />,
  },
  {
    accessorKey: 'last_login_at',
    header: 'Last Login',
    size: 170,
    enableColumnFilter: false,
    Cell: ({ row }) => <CellContent text={formatDateTime(row.original.last_login_at, 'Never')} />,
  },
  {
    accessorKey: 'enabled',
    header: 'Status',
    size: 120,
    filterVariant: 'select',
    filterSelectOptions: ENABLED_OPTIONS,
    Cell: ({ row }) => <EnabledStatusChip enabled={row.original.enabled} />,
  },
]
