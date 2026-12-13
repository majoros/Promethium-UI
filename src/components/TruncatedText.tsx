import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import type { TypographyProps } from '@mui/material'
import { Box, IconButton, Tooltip, Typography } from '@mui/material'
import { useSnackbar } from 'notistack'

import { FALLBACK_MESSAGES, SNACKBAR_MESSAGES, TOOLTIP_MESSAGES } from '@/config/ui'

// Text truncated by character count with the full value in a tooltip, and an
// optional always-visible copy button. For dialogs; tables use CellContent.

interface TruncatedTextProps {
  readonly text: string | null | undefined
  readonly maxLength?: number
  readonly showCopy?: boolean
  readonly fallback?: string
  readonly variant?: TypographyProps['variant']
}

export default function TruncatedText({
  text,
  maxLength = 32,
  showCopy = false,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE,
  variant = 'body1',
}: TruncatedTextProps) {
  const { enqueueSnackbar } = useSnackbar()

  if (!text) {
    return <Typography variant={variant}>{fallback}</Typography>
  }

  const shouldTruncate = text.length > maxLength
  const displayText = shouldTruncate ? `${text.slice(0, maxLength)}...` : text

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      enqueueSnackbar(SNACKBAR_MESSAGES.COPIED_TO_CLIPBOARD, { variant: 'success' })
    } catch {
      enqueueSnackbar(SNACKBAR_MESSAGES.COPY_FAILED, { variant: 'error' })
    }
  }

  const textElement = (
    <Typography variant={variant} component='span'>
      {displayText}
    </Typography>
  )

  if (showCopy) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Tooltip title={shouldTruncate ? text : ''} placement='top'>
          {textElement}
        </Tooltip>
        <Tooltip title={TOOLTIP_MESSAGES.COPY_TO_CLIPBOARD}>
          <IconButton onClick={handleCopy} sx={{ p: 0.25 }} size='small'>
            <ContentCopyIcon fontSize='small' />
          </IconButton>
        </Tooltip>
      </Box>
    )
  }

  if (shouldTruncate) {
    return (
      <Tooltip title={text} placement='top'>
        {textElement}
      </Tooltip>
    )
  }

  return textElement
}
