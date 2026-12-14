import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { Box, IconButton, Paper, Tooltip, Typography } from '@mui/material'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

// The paper every dashboard tile sits in: a title bar with an optional link to the
// page that lists what the tile summarizes, and a body that fills the rest.

interface TileFrameProps {
  readonly title: string
  readonly subtitle?: string
  /** Route to the full list behind the tile. */
  readonly to?: '/invoices' | '/delivery-orders' | '/tanks' | '/payments' | '/customers' | '/users'
  readonly linkLabel?: string
  readonly actions?: ReactNode
  readonly minHeight?: number
  readonly children: ReactNode
}

export default function TileFrame({
  title,
  subtitle,
  to,
  linkLabel = 'View all',
  actions,
  minHeight,
  children,
}: TileFrameProps) {
  return (
    <Paper
      variant='outlined'
      sx={{
        height: '100%',
        minHeight,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, pt: 1.5, pb: 0.5 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='h6' component='h2' noWrap sx={{ fontSize: '1.05rem' }}>
            {title}
          </Typography>
          {subtitle ? (
            <Typography variant='caption' color='text.secondary' noWrap component='div'>
              {subtitle}
            </Typography>
          ) : null}
        </Box>
        {actions}
        {to ? (
          <Tooltip title={linkLabel}>
            <IconButton component={Link} to={to} size='small' aria-label={linkLabel}>
              <ArrowForwardIcon fontSize='small' />
            </IconButton>
          </Tooltip>
        ) : null}
      </Box>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          px: 2,
          pb: 2,
          pt: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {children}
      </Box>
    </Paper>
  )
}
