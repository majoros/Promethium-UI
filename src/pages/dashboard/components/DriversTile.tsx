import { Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'

import type { DriverActivityReport } from '@/pages/reports/types'
import { formatCurrency, formatGallons } from '@/utils/formatting'

import TileState from './TileState'

// Deliveries per driver over the window, most gallons first.

interface DriversTileProps {
  readonly report: DriverActivityReport | undefined
  readonly isLoading: boolean
  readonly isError: boolean
}

export default function DriversTile({ report, isLoading, isError }: DriversTileProps) {
  const rows = report?.rows ?? []

  return (
    <TileState
      isLoading={isLoading}
      isError={isError}
      isEmpty={report !== undefined && rows.length === 0}
      emptyMessage='No deliveries in this window'
      minHeight={160}
    >
      <Table size='small' aria-label='Driver activity'>
        <TableHead>
          <TableRow>
            <TableCell>Driver</TableCell>
            <TableCell align='right'>Deliveries</TableCell>
            <TableCell align='right'>Gallons</TableCell>
            <TableCell align='right'>Avg / Stop</TableCell>
            <TableCell align='right'>Sales</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.driver_pid ?? row.driver_name} hover>
              <TableCell sx={{ maxWidth: 0, width: '32%' }}>
                <Typography variant='body2' noWrap>
                  {row.driver_name}
                </Typography>
              </TableCell>
              <TableCell align='right'>
                {row.deliveries}
                {row.emergency_deliveries ? (
                  <Typography variant='caption' color='warning.main' component='span'>
                    {' '}
                    ({row.emergency_deliveries} emerg.)
                  </Typography>
                ) : null}
              </TableCell>
              <TableCell align='right' sx={{ whiteSpace: 'nowrap' }}>
                {formatGallons(row.gallons)}
              </TableCell>
              <TableCell align='right' sx={{ whiteSpace: 'nowrap' }}>
                {formatGallons(row.average_gallons)}
              </TableCell>
              <TableCell align='right' sx={{ whiteSpace: 'nowrap' }}>
                {formatCurrency(row.sales_amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TileState>
  )
}
