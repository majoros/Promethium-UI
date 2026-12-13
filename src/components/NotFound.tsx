import SearchOffIcon from '@mui/icons-material/SearchOff'
import { Box, Button, Paper, Typography } from '@mui/material'
import { Link } from '@tanstack/react-router'

// Rendered by the router for unknown paths (notFoundComponent on the root route).

export default function NotFound() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4 }}>
      <Paper variant='outlined' sx={{ p: 4, textAlign: 'center', maxWidth: 420 }}>
        <SearchOffIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
        <Typography variant='h6' gutterBottom>
          Page Not Found
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          The page you are looking for does not exist or has been moved.
        </Typography>
        <Button component={Link} to='/' variant='contained'>
          Back to Dashboard
        </Button>
      </Paper>
    </Box>
  )
}
