import CancelIcon from '@mui/icons-material/Cancel'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material'
import { useSnackbar } from 'notistack'
import { useState } from 'react'

import { CancelButton } from '@/components/Button'
import { API_ENDPOINTS } from '@/config/api'
import { OBJECT_LABELS, ORDER_STATUS_LABELS } from '@/config/constants'
import { useRowAction } from '@/hooks/useTableActions'
import { customerDisplayName, formatGallons } from '@/utils/formatting'

import type { DeliveryOrderCancel, DeliveryOrderProps } from '../types'

// Cancel an open order, with an optional reason the server appends to the notes.

interface CancelDeliveryOrderDialogProps {
  readonly order: DeliveryOrderProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

export default function CancelDeliveryOrderDialog({
  order,
  open,
  onClose,
  onSuccess,
}: CancelDeliveryOrderDialogProps) {
  const { enqueueSnackbar } = useSnackbar()
  const [reason, setReason] = useState('')

  const { mutateAsync: cancel, isPending } = useRowAction<DeliveryOrderProps, DeliveryOrderCancel>({
    path: API_ENDPOINTS.deliveryOrders.cancel,
    object: OBJECT_LABELS.DELIVERY_ORDER,
    action: 'cancelled',
    verb: 'cancel',
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const handleClose = () => {
    setReason('')
    onClose()
  }

  const handleConfirm = async () => {
    try {
      await cancel({ pid: order.pid, payload: { reason: reason.trim() || null } })
      handleClose()
    } catch {
      // apiFetch has shown the error; keep the dialog open.
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth='sm'
      disableRestoreFocus
      data-testid='delivery-orders-cancel-dialog'
    >
      <DialogTitle>Cancel {order.order_number}?</DialogTitle>
      <DialogContent>
        <Alert severity='warning' sx={{ mb: 2 }}>
          This {ORDER_STATUS_LABELS[order.status].toLowerCase()} order for{' '}
          {formatGallons(order.requested_gallons)} to {customerDisplayName(order.customer)} will be
          cancelled. Cancelled orders cannot be reopened.
        </Alert>
        <TextField
          id='cancel-reason'
          label='Reason'
          fullWidth
          multiline
          rows={3}
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          helperText='Optional. Added to the delivery notes.'
        />
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={handleClose} disabled={isPending}>
          Keep Order
        </CancelButton>
        <Button
          variant='contained'
          color='error'
          startIcon={<CancelIcon />}
          onClick={() => void handleConfirm()}
          disabled={isPending}
          data-testid='btn-cancel-order'
        >
          Cancel Order
        </Button>
      </DialogActions>
    </Dialog>
  )
}
