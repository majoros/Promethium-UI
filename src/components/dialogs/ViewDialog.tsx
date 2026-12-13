import { Dialog, DialogActions, DialogContent, Stack } from '@mui/material'
import type { ReactNode } from 'react'

import { CloseButton } from '@/components/Button'
import type { ViewField } from '@/components/ViewFields'
import { FieldsRenderer } from '@/components/ViewFields'
import { DialogTitleWithExpand } from '@/components/dialogs/DialogTitleWithExpand'
import { useDialogSetup } from '@/hooks/useDialogSetup'

interface ViewDialogProps {
  readonly open: boolean
  readonly onClose: () => void
  readonly title: string
  /** Rendered above the fields: a status chip row, a summary card. */
  readonly header?: ReactNode
  readonly fields: ViewField[]
  /** Rendered beside Close, e.g. an Edit button. */
  readonly actions?: ReactNode
  readonly testId?: string
}

// Read-only details dialog. Pages supply the fields from a getXFields(data) helper.

export default function ViewDialog({
  open,
  onClose,
  title,
  header,
  fields,
  actions,
  testId,
}: ViewDialogProps) {
  const { fullScreen, autoFullScreen, manualFullScreen, toggleFullScreen } = useDialogSetup()

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='md'
      fullScreen={fullScreen}
      disableRestoreFocus
      data-testid={testId}
    >
      <DialogTitleWithExpand
        autoFullScreen={autoFullScreen}
        manualFullScreen={manualFullScreen}
        onToggleFullScreen={toggleFullScreen}
      >
        {title}
      </DialogTitleWithExpand>
      <DialogContent sx={{ mt: 1 }}>
        {header ? (
          <Stack spacing={2}>
            {header}
            <FieldsRenderer fields={fields} />
          </Stack>
        ) : (
          <FieldsRenderer fields={fields} />
        )}
      </DialogContent>
      <DialogActions>
        {actions}
        <CloseButton onClick={onClose} />
      </DialogActions>
    </Dialog>
  )
}
