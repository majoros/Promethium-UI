import { Stack, Typography } from '@mui/material'
import type { MRT_Row } from 'material-react-table'

import { EditButton } from '@/components/Button'
import { EnabledStatusChip } from '@/components/Chip'
import ViewDialog from '@/components/dialogs/ViewDialog'

import { getTruckFields, truckDescription } from '../fields'
import type { TruckProps } from '../types'

// Types

interface ViewTruckDialogProps {
  readonly truck: MRT_Row<TruckProps>
  readonly open: boolean
  readonly onClose: () => void
  readonly onEdit?: (row: MRT_Row<TruckProps>) => void
}

// Component

export default function ViewTruckDialog({ truck, open, onClose, onEdit }: ViewTruckDialogProps) {
  const data = truck.original
  const description = truckDescription(data)

  return (
    <ViewDialog
      open={open}
      onClose={onClose}
      title={`Truck ${data.truck_number}`}
      header={
        <Stack direction='row' spacing={1.5} alignItems='center'>
          <EnabledStatusChip
            enabled={data.enabled}
            activeLabel='In Service'
            inactiveLabel='Out of Service'
          />
          {description ? (
            <Typography variant='body2' color='text.secondary'>
              {description}
            </Typography>
          ) : null}
        </Stack>
      }
      fields={getTruckFields(data)}
      actions={onEdit ? <EditButton onClick={() => onEdit(truck)} /> : undefined}
      testId='trucks-view-dialog'
    />
  )
}
