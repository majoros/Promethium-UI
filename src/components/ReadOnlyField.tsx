import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import { Box, Button, Grid, Tooltip, Typography } from '@mui/material'
import { useSnackbar } from 'notistack'
import type { ReactNode } from 'react'

import { FALLBACK_MESSAGES, SNACKBAR_MESSAGES, TOOLTIP_MESSAGES } from '@/config/ui'

// A read-only field rendered as a labelled, outlined value box with an optional
// inline Copy action. Sits in a Grid container.

interface ReadOnlyFieldProps {
  readonly label: string
  readonly children: ReactNode
  readonly copyText?: string
  readonly size?: number
  readonly helperText?: string
  /** Just the label and content, no outlined box, when the content frames itself. */
  readonly bare?: boolean
}

export default function ReadOnlyField({
  label,
  children,
  copyText,
  size = 6,
  helperText,
  bare = false,
}: ReadOnlyFieldProps) {
  const { enqueueSnackbar } = useSnackbar()

  const handleCopy = async () => {
    if (!copyText) return
    try {
      await navigator.clipboard.writeText(copyText)
      enqueueSnackbar(SNACKBAR_MESSAGES.COPIED_TO_CLIPBOARD, { variant: 'success' })
    } catch {
      enqueueSnackbar(SNACKBAR_MESSAGES.COPY_FAILED, { variant: 'error' })
    }
  }

  const isEmpty = children === null || children === undefined || children === ''
  const content = isEmpty ? (
    <Typography variant='body2' color='text.disabled'>
      {FALLBACK_MESSAGES.NOT_AVAILABLE}
    </Typography>
  ) : (
    children
  )

  if (bare) {
    return (
      <Grid size={{ xs: 12, sm: size }}>
        {label ? (
          <Typography variant='body2' color='text.secondary' sx={{ mb: 0.5 }}>
            {label}
          </Typography>
        ) : null}
        {content}
        {helperText ? (
          <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.375 }}>
            {helperText}
          </Typography>
        ) : null}
      </Grid>
    )
  }

  return (
    <Grid size={{ xs: 12, sm: size }}>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 0.5 }}>
        {label}
      </Typography>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'stretch',
          minHeight: 56,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          bgcolor: 'action.hover',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            px: 1.5,
            py: 0.75,
            wordBreak: 'break-word',
          }}
        >
          {content}
        </Box>
        {copyText ? (
          <Tooltip title={TOOLTIP_MESSAGES.COPY_TO_CLIPBOARD}>
            <Button
              onClick={handleCopy}
              size='small'
              color='inherit'
              startIcon={<ContentCopyIcon fontSize='small' />}
              aria-label={TOOLTIP_MESSAGES.COPY_TO_CLIPBOARD}
              sx={{
                borderLeft: 1,
                borderColor: 'divider',
                borderRadius: 0,
                px: 1.5,
                color: 'text.secondary',
                textTransform: 'none',
                flexShrink: 0,
              }}
            >
              Copy
            </Button>
          </Tooltip>
        ) : null}
      </Box>
      {helperText ? (
        <Typography
          variant='caption'
          color='text.secondary'
          sx={{ display: 'block', mx: 1.75, mt: 0.375 }}
        >
          {helperText}
        </Typography>
      ) : null}
    </Grid>
  )
}
