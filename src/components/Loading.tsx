import { Box, CircularProgress } from '@mui/material'

// Centered spinner for lazy routes and page-level loads.

interface LoadingProps {
  readonly height?: string | number
}

export default function Loading({ height = '60vh' }: LoadingProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height,
        width: '100%',
      }}
      data-testid='loading'
    >
      <CircularProgress />
    </Box>
  )
}
