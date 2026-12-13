import { Stack } from '@mui/material'
import type { MRT_Row } from 'material-react-table'

import { EditButton } from '@/components/Button'
import { CustomerTypeChip, EnabledStatusChip } from '@/components/Chip'
import ViewDialog from '@/components/dialogs/ViewDialog'
import { customerDisplayName } from '@/utils/formatting'

import { getCustomerFields } from '../fields'
import type { CustomerProps } from '../types'

// Types

interface ViewCustomerDialogProps {
  readonly customer: MRT_Row<CustomerProps>
  readonly open: boolean
  readonly onClose: () => void
  /** Switches to the edit dialog for this customer. */
  readonly onEdit?: (row: MRT_Row<CustomerProps>) => void
}

// Component

export default function ViewCustomerDialog({
  customer,
  open,
  onClose,
  onEdit,
}: ViewCustomerDialogProps) {
  const data = customer.original

  return (
    <ViewDialog
      open={open}
      onClose={onClose}
      title={customerDisplayName(data)}
      header={
        <Stack direction='row' spacing={1}>
          <CustomerTypeChip type={data.customer_type} />
          <EnabledStatusChip enabled={data.enabled} />
        </Stack>
      }
      fields={getCustomerFields(data)}
      actions={onEdit ? <EditButton onClick={() => onEdit(customer)} /> : undefined}
      testId='customers-view-dialog'
    />
  )
}
