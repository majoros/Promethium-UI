import { Stack } from '@mui/material'
import type { MRT_Row } from 'material-react-table'

import { EditButton } from '@/components/Button'
import { EnabledStatusChip } from '@/components/Chip'
import ViewDialog from '@/components/dialogs/ViewDialog'
import type { CustomerProps } from '@/pages/customers/types'

import { getTankFields } from '../fields'
import type { TankProps } from '../types'

// Types

interface ViewTankDialogProps {
  readonly tank: MRT_Row<TankProps>
  readonly customer?: CustomerProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onEdit?: (row: MRT_Row<TankProps>) => void
}

// Component

export default function ViewTankDialog({
  tank,
  customer,
  open,
  onClose,
  onEdit,
}: ViewTankDialogProps) {
  const data = tank.original

  return (
    <ViewDialog
      open={open}
      onClose={onClose}
      title={data.label}
      header={
        <Stack direction='row' spacing={1}>
          <EnabledStatusChip enabled={data.enabled} />
        </Stack>
      }
      fields={getTankFields(data, customer)}
      actions={onEdit ? <EditButton onClick={() => onEdit(tank)} /> : undefined}
      testId='tanks-view-dialog'
    />
  )
}
