import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import {
  Box,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  Typography,
} from '@mui/material'
import { useState } from 'react'

import { CancelButton, DeleteButton } from '@/components/Button'
import { DELETE_CONFIRMATION, DELETE_WARNING } from '@/config/ui'

interface DeleteDialogProps {
  readonly open: boolean
  readonly title: string
  /** What is about to be deleted, shown prominently: "Customer: Jane Doe". */
  readonly objectName?: string
  readonly message?: string
  readonly confirmationLabel?: string
  readonly onConfirm: () => void
  readonly onCancel: () => void
  readonly isDeleting?: boolean
}

// Confirmation dialog for deletes. The checkbox must be ticked before Delete enables.

export default function DeleteDialog({
  open,
  title,
  objectName,
  message,
  confirmationLabel = DELETE_CONFIRMATION,
  onConfirm,
  onCancel,
  isDeleting = false,
}: DeleteDialogProps) {
  const [checked, setChecked] = useState(false)

  const handleConfirm = () => {
    if (checked) {
      onConfirm()
      setChecked(false)
    }
  }

  const handleClose = () => {
    setChecked(false)
    onCancel()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='sm'
      fullWidth
      disableRestoreFocus
      data-testid='delete-dialog'
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <WarningAmberIcon color='error' />
        {title}
      </DialogTitle>
      <DialogContent>
        {objectName ? (
          <Box sx={{ mb: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
            <Typography variant='body2' color='text.secondary'>
              {DELETE_WARNING}
            </Typography>
            <Typography variant='subtitle1' fontWeight={700} sx={{ wordBreak: 'break-all' }}>
              {objectName}
            </Typography>
          </Box>
        ) : null}
        {message ? <DialogContentText sx={{ mb: 2 }}>{message}</DialogContentText> : null}
        <FormControlLabel
          control={
            <Checkbox
              id='delete-confirmation-checkbox'
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              disabled={isDeleting}
              data-testid='delete-dialog-checkbox'
            />
          }
          label={confirmationLabel}
        />
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={handleClose} disabled={isDeleting} />
        <DeleteButton onClick={handleConfirm} disabled={!checked || isDeleting} />
      </DialogActions>
    </Dialog>
  )
}
