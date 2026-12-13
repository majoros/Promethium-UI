import type { ButtonProps } from '@mui/material'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import type { ReactNode } from 'react'

import { CancelButton } from '@/components/Button'

interface ConfirmDialogProps {
  readonly open: boolean
  readonly title: string
  /** What is about to happen, shown in an alert. */
  readonly children: ReactNode
  readonly severity?: 'info' | 'warning' | 'error'
  readonly confirmLabel: string
  readonly confirmColor?: ButtonProps['color']
  readonly confirmIcon?: ReactNode
  readonly cancelLabel?: string
  readonly isProcessing?: boolean
  readonly onConfirm: () => void
  readonly onClose: () => void
  readonly testId?: string
}

// A yes/no confirmation for an action with no form of its own (dispatch, void).
// Deletes use DeleteDialog, which adds the checkbox safeguard.

export default function ConfirmDialog({
  open,
  title,
  children,
  severity = 'info',
  confirmLabel,
  confirmColor = 'primary',
  confirmIcon,
  cancelLabel,
  isProcessing = false,
  onConfirm,
  onClose,
  testId = 'confirm-dialog',
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='sm' data-testid={testId}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Alert severity={severity} sx={{ mt: 1 }}>
          {children}
        </Alert>
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={onClose} disabled={isProcessing}>
          {cancelLabel}
        </CancelButton>
        <Button
          variant='contained'
          color={confirmColor}
          startIcon={confirmIcon}
          onClick={onConfirm}
          disabled={isProcessing}
          data-testid={`${testId}-confirm`}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
