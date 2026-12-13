import CancelIcon from '@mui/icons-material/Cancel'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CloseIcon from '@mui/icons-material/Close'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import type { ButtonProps } from '@mui/material'
import { Button, Tooltip } from '@mui/material'
import type { ReactNode } from 'react'

import { TOOLTIP_MESSAGES } from '@/config/ui'

// The buttons every dialog uses, so they look and label the same everywhere.

interface DialogButtonProps {
  readonly 'onClick': () => void
  readonly 'disabled'?: boolean
  readonly 'variant'?: ButtonProps['variant']
  readonly 'color'?: ButtonProps['color']
  readonly 'startIcon'?: ButtonProps['startIcon']
  readonly 'children'?: ReactNode
  readonly 'data-testid'?: string
}

export function CancelButton({ onClick, disabled, children, ...props }: DialogButtonProps) {
  return (
    <Button
      onClick={onClick}
      variant='outlined'
      startIcon={<CancelIcon />}
      disabled={disabled}
      data-testid='btn-cancel'
      {...props}
    >
      {children ?? 'Cancel'}
    </Button>
  )
}

export function SaveButton({ onClick, disabled, children, ...props }: DialogButtonProps) {
  return (
    <Tooltip title={TOOLTIP_MESSAGES.SAVE}>
      <span style={{ display: 'flex' }}>
        <Button
          onClick={onClick}
          variant='contained'
          color='success'
          startIcon={<CheckCircleIcon />}
          disabled={disabled}
          data-testid='btn-save'
          {...props}
        >
          {children ?? 'Save'}
        </Button>
      </span>
    </Tooltip>
  )
}

export function EditButton({ onClick, disabled, children, ...props }: DialogButtonProps) {
  return (
    <Button
      onClick={onClick}
      variant='contained'
      color='primary'
      startIcon={<EditIcon />}
      disabled={disabled}
      data-testid='btn-edit'
      {...props}
    >
      {children ?? 'Edit'}
    </Button>
  )
}

export function CloseButton({ onClick, disabled, children, ...props }: DialogButtonProps) {
  return (
    <Tooltip title={TOOLTIP_MESSAGES.CLOSE}>
      <span style={{ display: 'flex' }}>
        <Button
          onClick={onClick}
          variant='outlined'
          startIcon={<CloseIcon />}
          disabled={disabled}
          data-testid='btn-close'
          {...props}
        >
          {children ?? 'Close'}
        </Button>
      </span>
    </Tooltip>
  )
}

export function DeleteButton({ onClick, disabled, children, ...props }: DialogButtonProps) {
  return (
    <Tooltip title={TOOLTIP_MESSAGES.DELETE_AND_CLOSE}>
      <span style={{ display: 'flex' }}>
        <Button
          onClick={onClick}
          variant='contained'
          color='error'
          startIcon={<DeleteIcon />}
          disabled={disabled}
          data-testid='btn-delete'
          {...props}
        >
          {children ?? 'Delete'}
        </Button>
      </span>
    </Tooltip>
  )
}

export function ResetButton({ onClick, disabled, children, ...props }: DialogButtonProps) {
  return (
    <Button
      onClick={onClick}
      variant='outlined'
      startIcon={<RestartAltIcon />}
      disabled={disabled}
      data-testid='btn-reset'
      {...props}
    >
      {children ?? 'Reset'}
    </Button>
  )
}

export function CopyButton({ onClick, disabled, children, ...props }: DialogButtonProps) {
  return (
    <Button
      onClick={onClick}
      variant='outlined'
      color='success'
      startIcon={<ContentCopyIcon />}
      disabled={disabled}
      data-testid='btn-copy'
      {...props}
    >
      {children ?? 'Copy'}
    </Button>
  )
}
