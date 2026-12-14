import {
  Box,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

import { CustomerTypeChip } from '@/components/Chip'
import type { ReceivablesReport } from '@/pages/reports/types'
import { formatCurrency, formatDate } from '@/utils/formatting'

import TileState from './TileState'

// Outstanding balances: the aging buckets across the top, then the customers who owe
// the most. Overdue amounts read in red.

interface ReceivablesTileProps {
  readonly report: ReceivablesReport | undefined
  readonly isLoading: boolean
  readonly isError: boolean
  readonly maxRows?: number
}

const AGING_BUCKETS: { key: keyof ReceivablesReport['aging']; label: string; overdue: boolean }[] =
  [
    { key: 'current', label: 'Current', overdue: false },
    { key: 'days_1_30', label: '1–30 days', overdue: true },
    { key: 'days_31_60', label: '31–60 days', overdue: true },
    { key: 'over_60', label: 'Over 60', overdue: true },
  ]

export default function ReceivablesTile({
  report,
  isLoading,
  isError,
  maxRows = 6,
}: ReceivablesTileProps) {
  const rows = report?.rows.slice(0, maxRows) ?? []
  const more = (report?.rows.length ?? 0) - rows.length

  return (
    <TileState
      isLoading={isLoading}
      isError={isError}
      isEmpty={report !== undefined && report.rows.length === 0}
      emptyMessage='No open invoices'
      minHeight={200}
    >
      {report ? (
        <>
          <Grid container spacing={1} sx={{ mb: 1.5 }}>
            {AGING_BUCKETS.map(({ key, label, overdue }) => {
              const amount = Number(report.aging[key])
              return (
                <Grid key={key} size={{ xs: 6, sm: 3 }}>
                  <Box sx={{ p: 1, borderRadius: 1, bgcolor: 'action.hover' }}>
                    <Typography variant='caption' color='text.secondary' noWrap component='div'>
                      {label}
                    </Typography>
                    <Typography
                      variant='subtitle1'
                      noWrap
                      sx={{
                        fontWeight: 600,
                        color: overdue && amount > 0 ? 'error.main' : 'text.primary',
                      }}
                    >
                      {formatCurrency(amount)}
                    </Typography>
                  </Box>
                </Grid>
              )
            })}
          </Grid>
          <Table size='small' aria-label='Customers with open balances'>
            <TableHead>
              <TableRow>
                <TableCell>Customer</TableCell>
                <TableCell align='right'>Invoices</TableCell>
                <TableCell align='right'>Balance</TableCell>
                <TableCell align='right'>Overdue</TableCell>
                <TableCell>Oldest Due</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => {
                const overdue = Number(row.overdue_balance)
                return (
                  <TableRow key={row.customer_pid} hover>
                    <TableCell sx={{ maxWidth: 0, width: '40%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                        <Typography variant='body2' noWrap title={row.customer_name}>
                          {row.customer_name}
                        </Typography>
                        <CustomerTypeChip type={row.customer_type} />
                      </Box>
                    </TableCell>
                    <TableCell align='right'>{row.open_invoices}</TableCell>
                    <TableCell align='right'>{formatCurrency(row.balance_due)}</TableCell>
                    <TableCell
                      align='right'
                      sx={{ color: overdue > 0 ? 'error.main' : 'text.secondary' }}
                    >
                      {overdue > 0 ? formatCurrency(overdue) : '—'}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {formatDate(row.oldest_due_on, '—')}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          {more > 0 ? (
            <Typography variant='caption' color='text.secondary' sx={{ mt: 1 }}>
              {more} more {more === 1 ? 'customer' : 'customers'} with a balance
            </Typography>
          ) : null}
        </>
      ) : null}
    </TileState>
  )
}
