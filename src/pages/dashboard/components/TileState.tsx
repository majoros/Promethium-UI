import { Box, Skeleton, Typography } from '@mui/material'
import type { ReactNode } from 'react'

// The three non-happy states a data tile has, given one treatment each. An empty
// chart renders as a blank box and reads as broken, so each tile body wraps itself
// in this rather than deciding the cases on its own.

interface TileStateProps {
  readonly isLoading: boolean
  readonly isError: boolean
  /** The query succeeded but there is nothing to show. */
  readonly isEmpty?: boolean
  readonly emptyMessage?: string
  readonly errorMessage?: string
  readonly minHeight?: number
  readonly children: ReactNode
}

export default function TileState({
  isLoading,
  isError,
  isEmpty = false,
  emptyMessage = 'Nothing to show',
  errorMessage = 'Report unavailable',
  minHeight = 48,
  children,
}: TileStateProps) {
  if (isLoading) {
    return <Skeleton variant='rounded' sx={{ flex: 1, minHeight }} />
  }
  if (isError || isEmpty) {
    return (
      <Box
        sx={{ flex: 1, minHeight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Typography variant='body2' color='text.secondary'>
          {isError ? errorMessage : emptyMessage}
        </Typography>
      </Box>
    )
  }
  return children
}
