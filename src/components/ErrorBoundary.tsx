import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import { Box, Button, Paper, Typography } from '@mui/material'
import type { ErrorComponentProps } from '@tanstack/react-router'

// Rendered by the router when a route throws (errorComponent on the root route).

export default function ErrorBoundary({ error, reset }: ErrorComponentProps) {
  console.error(error)

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4 }}>
      <Paper variant='outlined' sx={{ p: 4, textAlign: 'center', maxWidth: 480 }}>
        <ErrorOutlineIcon sx={{ fontSize: 48, color: 'error.main', mb: 2 }} />
        <Typography variant='h6' gutterBottom>
          Something went wrong
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
          An unexpected error occurred. Try again, or refresh the page.
        </Typography>
        {error instanceof Error && error.message ? (
          <Typography
            variant='caption'
            color='text.disabled'
            component='pre'
            sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', mb: 2 }}
          >
            {error.message}
          </Typography>
        ) : null}
        <Button onClick={reset} variant='contained'>
          Try Again
        </Button>
      </Paper>
    </Box>
  )
}
