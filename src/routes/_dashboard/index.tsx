import { createFileRoute } from '@tanstack/react-router'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

export const Route = createFileRoute('/_dashboard/')({
  component: DashboardPage,
})

const tiles = [
  { label: 'Active items', value: '128' },
  { label: 'Pending', value: '14' },
  { label: 'Errors', value: '2' },
]

function DashboardPage() {
  return (
    <Grid container spacing={2}>
      {tiles.map((tile) => (
        <Grid key={tile.label} size={{ xs: 12, sm: 6, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="overline" color="text.secondary">
              {tile.label}
            </Typography>
            <Typography variant="h4">{tile.value}</Typography>
          </Paper>
        </Grid>
      ))}
    </Grid>
  )
}
