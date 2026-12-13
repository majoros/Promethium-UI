import { Stack } from '@mui/material'
import type { MRT_Row } from 'material-react-table'

import { EditButton } from '@/components/Button'
import { OrderStatusChip, OrderTypeChip } from '@/components/Chip'
import ViewDialog from '@/components/dialogs/ViewDialog'
import { isOpenOrder } from '@/config/constants'

import { getDeliveryOrderFields } from '../fields'
import type { DeliveryOrderProps } from '../types'

// Types

interface ViewDeliveryOrderDialogProps {
  readonly order: MRT_Row<DeliveryOrderProps>
  readonly open: boolean
  readonly onClose: () => void
  readonly onEdit?: (row: MRT_Row<DeliveryOrderProps>) => void
}

// Component

export default function ViewDeliveryOrderDialog({
  order,
  open,
  onClose,
  onEdit,
}: ViewDeliveryOrderDialogProps) {
  const data = order.original

  return (
    <ViewDialog
      open={open}
      onClose={onClose}
      title={data.order_number}
      header={
        <Stack direction='row' spacing={1}>
          <OrderStatusChip status={data.status} />
          <OrderTypeChip type={data.order_type} />
        </Stack>
      }
      fields={getDeliveryOrderFields(data)}
      actions={
        onEdit && isOpenOrder(data.status) ? (
          <EditButton onClick={() => onEdit(order)} />
        ) : undefined
      }
      testId='delivery-orders-view-dialog'
    />
  )
}
