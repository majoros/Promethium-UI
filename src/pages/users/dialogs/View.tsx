import { Chip, Stack } from '@mui/material'
import type { MRT_Row } from 'material-react-table'

import { EditButton } from '@/components/Button'
import { EnabledStatusChip, UserRoleChip } from '@/components/Chip'
import ViewDialog from '@/components/dialogs/ViewDialog'
import { personFullName } from '@/utils/formatting'

import { getUserFields } from '../fields'
import { isLicenseExpired } from '../helpers'
import type { UserProps } from '../types'

// Types

interface ViewUserDialogProps {
  readonly user: MRT_Row<UserProps>
  readonly open: boolean
  readonly onClose: () => void
  readonly onEdit?: (row: MRT_Row<UserProps>) => void
}

// Component

export default function ViewUserDialog({ user, open, onClose, onEdit }: ViewUserDialogProps) {
  const data = user.original

  return (
    <ViewDialog
      open={open}
      onClose={onClose}
      title={personFullName(data) ?? data.email}
      header={
        <Stack direction='row' spacing={1}>
          <UserRoleChip role={data.role} />
          <EnabledStatusChip enabled={data.enabled} />
          {isLicenseExpired(data) ? (
            <Chip label='License expired' color='error' size='small' variant='outlined' />
          ) : null}
        </Stack>
      }
      fields={getUserFields(data)}
      actions={onEdit ? <EditButton onClick={() => onEdit(user)} /> : undefined}
      testId='users-view-dialog'
    />
  )
}
