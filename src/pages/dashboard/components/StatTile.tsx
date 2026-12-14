import { Box, Paper, Skeleton, Typography } from '@mui/material'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

// A single headline figure with a caption, linking to the page behind it.

export type StatTone = 'default' | 'success' | 'warning' | 'error'

const TONE_COLOR: Record<StatTone, string> = {
  default: 'text.primary',
  success: 'success.main',
  warning: 'warning.main',
  error: 'error.main',
}

interface StatTileProps {
  readonly label: string
  readonly value: string | undefined
  readonly caption?: ReactNode
  readonly icon?: ReactNode
  readonly tone?: StatTone
  readonly to?: '/invoices' | '/delivery-orders' | '/tanks' | '/payments' | '/customers'
  readonly isLoading: boolean
  readonly isError: boolean
}

export default function StatTile({
  label,
  value,
  caption,
  icon,
  tone = 'default',
  to,
  isLoading,
  isError,
}: StatTileProps) {
  const linkProps = to ? { component: Link, to } : {}
  return (
    <Paper
      variant='outlined'
      {...linkProps}
      sx={{
        'p': 2,
        'height': '100%',
        'display': 'block',
        'textDecoration': 'none',
        'color': 'inherit',
        'transition': (theme) => theme.transitions.create(['border-color', 'background-color']),
        '&:hover': to ? { borderColor: 'primary.main' } : undefined,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant='overline' color='text.secondary' noWrap sx={{ flex: 1 }}>
          {label}
        </Typography>
        {icon ? <Box sx={{ color: 'text.disabled', display: 'flex' }}>{icon}</Box> : null}
      </Box>
      {isLoading ? (
        <Skeleton variant='text' width='60%' sx={{ fontSize: '2.125rem' }} />
      ) : (
        <Typography
          variant='h4'
          component='div'
          noWrap
          sx={{ color: isError ? 'text.disabled' : TONE_COLOR[tone], lineHeight: 1.2 }}
        >
          {isError ? '—' : (value ?? '—')}
        </Typography>
      )}
      <Typography variant='caption' color='text.secondary' noWrap component='div'>
        {isError ? 'Unavailable' : (caption ?? ' ')}
      </Typography>
    </Paper>
  )
}
