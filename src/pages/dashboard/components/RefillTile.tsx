import { Chip, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'

import type { RefillProjectionReport, RefillProjectionRow } from '@/pages/reports/types'
import { formatDate, formatGallons } from '@/utils/formatting'

import TileState from './TileState'

// Tanks projected to run low within the horizon, soonest first. Tanks with no open
// order are the ones that need dispatching, so those rows stand out.

interface RefillTileProps {
  readonly report: RefillProjectionReport | undefined
  readonly isLoading: boolean
  readonly isError: boolean
  readonly maxRows?: number
}

function dueLabel(row: RefillProjectionRow): { text: string; color: string } {
  const days = row.days_until_due
  if (days < 0) {
    return { text: `${-days} ${days === -1 ? 'day' : 'days'} overdue`, color: 'error.main' }
  }
  if (days === 0) return { text: 'Due today', color: 'warning.main' }
  return { text: `In ${days} ${days === 1 ? 'day' : 'days'}`, color: 'text.primary' }
}

export default function RefillTile({ report, isLoading, isError, maxRows = 8 }: RefillTileProps) {
  const rows = report?.rows.slice(0, maxRows) ?? []
  const more = (report?.rows.length ?? 0) - rows.length

  return (
    <TileState
      isLoading={isLoading}
      isError={isError}
      isEmpty={report !== undefined && report.rows.length === 0}
      emptyMessage='No tanks due in this window'
      minHeight={200}
    >
      <Table size='small' aria-label='Tanks due for refill'>
        <TableHead>
          <TableRow>
            <TableCell>Customer</TableCell>
            <TableCell>Tank</TableCell>
            <TableCell>Due</TableCell>
            <TableCell align='right'>Needs</TableCell>
            <TableCell>Order</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const due = dueLabel(row)
            return (
              <TableRow key={row.tank_pid} hover>
                <TableCell sx={{ maxWidth: 0, width: '34%' }}>
                  <Typography variant='body2' noWrap title={row.customer_name}>
                    {row.customer_name}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' noWrap component='div'>
                    {row.town}
                  </Typography>
                </TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.tank_label}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  <Typography variant='body2' sx={{ color: due.color, fontWeight: 600 }}>
                    {due.text}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' component='div'>
                    {formatDate(row.refill_due_on)}
                  </Typography>
                </TableCell>
                <TableCell align='right' sx={{ whiteSpace: 'nowrap' }}>
                  {formatGallons(row.estimated_gallons_needed)}
                </TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  {row.open_order_number ? (
                    <Typography variant='body2' color='text.secondary'>
                      {row.open_order_number}
                    </Typography>
                  ) : (
                    <Chip label='No order' size='small' color='warning' variant='outlined' />
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {more > 0 ? (
        <Typography variant='caption' color='text.secondary' sx={{ mt: 1 }}>
          {more} more {more === 1 ? 'tank' : 'tanks'} due
        </Typography>
      ) : null}
    </TileState>
  )
}
