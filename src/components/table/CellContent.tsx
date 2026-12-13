import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import { Box, IconButton, Tooltip, Typography } from '@mui/material'
import { useSnackbar } from 'notistack'
import type { MouseEvent, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'

import { FALLBACK_MESSAGES, SNACKBAR_MESSAGES, TOOLTIP_MESSAGES } from '@/config/ui'

// Table-cell text for dense tables: truncates with ellipsis (the cell styles from
// useCustomMaterialReactTable do the clipping), shows the full value in a tooltip only
// when it actually overflows, and can reveal a copy icon on hover.

interface CellContentProps {
  /** Raw value for the overflow tooltip and copy action. */
  readonly text?: string | null
  /** Custom render; defaults to text. */
  readonly children?: ReactNode
  readonly copyable?: boolean
  /** Shown when text is empty and there are no children. */
  readonly fallback?: string
}

export function CellContent({
  text,
  children,
  copyable = false,
  fallback = FALLBACK_MESSAGES.NOT_AVAILABLE,
}: CellContentProps) {
  const { enqueueSnackbar } = useSnackbar()
  const textRef = useRef<HTMLSpanElement>(null)
  const [isOverflowing, setIsOverflowing] = useState(false)

  useEffect(() => {
    const el = textRef.current
    if (!el) return

    const measure = () => setIsOverflowing(el.scrollWidth > el.clientWidth)
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, children])

  const hasValue = text !== null && text !== undefined && text !== ''

  if (!hasValue && children === undefined) {
    return (
      <Typography variant='body2' component='span' color='text.disabled'>
        {fallback}
      </Typography>
    )
  }

  const handleCopy = async (e: MouseEvent) => {
    e.stopPropagation()
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      enqueueSnackbar(SNACKBAR_MESSAGES.COPIED_TO_CLIPBOARD, { variant: 'success' })
    } catch {
      enqueueSnackbar(SNACKBAR_MESSAGES.COPY_FAILED, { variant: 'error' })
    }
  }

  return (
    <Box
      sx={{
        'display': 'flex',
        'alignItems': 'center',
        'gap': 0.5,
        'minWidth': 0,
        '&:hover .cell-copy-btn, &:focus-within .cell-copy-btn': { opacity: 1 },
      }}
    >
      <Tooltip title={isOverflowing ? (text ?? '') : ''} placement='top'>
        <Typography
          ref={textRef}
          variant='body2'
          component='span'
          noWrap
          sx={{ flex: 1, minWidth: 0 }}
        >
          {children ?? text}
        </Typography>
      </Tooltip>
      {copyable && hasValue ? (
        <Tooltip title={TOOLTIP_MESSAGES.COPY_TO_CLIPBOARD}>
          <IconButton
            className='cell-copy-btn'
            onClick={handleCopy}
            size='small'
            aria-label={TOOLTIP_MESSAGES.COPY_TO_CLIPBOARD}
            sx={{ p: 0.25, flexShrink: 0, opacity: 0, transition: 'opacity 0.15s' }}
          >
            <ContentCopyIcon fontSize='small' />
          </IconButton>
        </Tooltip>
      ) : null}
    </Box>
  )
}
