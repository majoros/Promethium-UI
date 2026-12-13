import BlockIcon from '@mui/icons-material/Block'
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
import { OBJECT_LABELS } from '@/config/constants'
import { useRowAction } from '@/hooks/useTableActions'
import type { CustomerProps } from '@/pages/customers/types'
import { customerDisplayName, formatCurrency } from '@/utils/formatting'

import type { InvoiceProps, InvoiceVoid } from '../types'

// Void an unpaid invoice, with an optional reason the server appends to the notes.

interface VoidInvoiceDialogProps {
  readonly invoice: InvoiceProps
  readonly customer?: CustomerProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

export default function VoidInvoiceDialog({
  invoice,
  customer,
  open,
  onClose,
  onSuccess,
}: VoidInvoiceDialogProps) {
  const { enqueueSnackbar } = useSnackbar()
  const [reason, setReason] = useState('')

  const { mutateAsync: voidInvoice, isPending } = useRowAction<InvoiceProps, InvoiceVoid>({
    path: API_ENDPOINTS.invoices.void,
    object: OBJECT_LABELS.INVOICE,
    action: 'voided',
    verb: 'void',
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const handleClose = () => {
    setReason('')
    onClose()
  }

  const handleConfirm = async () => {
    try {
      await voidInvoice({ pid: invoice.pid, payload: { reason: reason.trim() || null } })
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
      data-testid='invoices-void-dialog'
    >
      <DialogTitle>Void {invoice.invoice_number}?</DialogTitle>
      <DialogContent>
        <Alert severity='warning' sx={{ mb: 2 }}>
          This invoice for {formatCurrency(invoice.total)} to{' '}
          {customer ? customerDisplayName(customer) : 'the customer'} will be voided. Nothing will
          be owed on it, and void invoices cannot be reopened.
        </Alert>
        <TextField
          id='void-reason'
          label='Reason'
          fullWidth
          multiline
          rows={3}
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          helperText='Optional. Added to the invoice notes.'
        />
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={handleClose} disabled={isPending}>
          Keep Invoice
        </CancelButton>
        <Button
          variant='contained'
          color='error'
          startIcon={<BlockIcon />}
          onClick={() => void handleConfirm()}
          disabled={isPending}
          data-testid='btn-void-invoice'
        >
          Void Invoice
        </Button>
      </DialogActions>
    </Dialog>
  )
}
