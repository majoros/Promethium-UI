import { Box, useTheme } from '@mui/material'
import { BarChart } from '@mui/x-charts/BarChart'
import { useMemo } from 'react'

import { ReportPeriods } from '@/config/constants'
import type { DeliveriesReport } from '@/pages/reports/types'
import { formatGallons } from '@/utils/formatting'
import { dayjs } from '@/utils/utils'

import TileState from './TileState'

// Gallons delivered per period over the window. The report only returns periods that
// had a delivery, so daily buckets are filled in so a quiet day shows as a gap rather
// than the chart silently skipping it.

interface DeliveriesChartProps {
  readonly report: DeliveriesReport | undefined
  readonly isLoading: boolean
  readonly isError: boolean
}

interface Bucket {
  start: string
  end: string
  gallons: number
  deliveries: number
  emergency: number
}

function buildBuckets(report: DeliveriesReport): Bucket[] {
  const byStart = new Map(report.rows.map((row) => [row.period_start, row]))
  if (report.group_by !== ReportPeriods.DAY) {
    return report.rows.map((row) => ({
      start: row.period_start,
      end: row.period_end,
      gallons: Number(row.gallons),
      deliveries: row.deliveries,
      emergency: row.emergency_deliveries,
    }))
  }
  const buckets: Bucket[] = []
  let day = dayjs(report.start_on)
  const end = dayjs(report.end_on)
  while (!day.isAfter(end, 'day')) {
    const key = day.format('YYYY-MM-DD')
    const row = byStart.get(key)
    buckets.push({
      start: key,
      end: key,
      gallons: row ? Number(row.gallons) : 0,
      deliveries: row?.deliveries ?? 0,
      emergency: row?.emergency_deliveries ?? 0,
    })
    day = day.add(1, 'day')
  }
  return buckets
}

export default function DeliveriesChart({ report, isLoading, isError }: DeliveriesChartProps) {
  const theme = useTheme()
  const buckets = useMemo(() => (report ? buildBuckets(report) : []), [report])
  const total = buckets.reduce((sum, bucket) => sum + bucket.deliveries, 0)
  const weekly = report?.group_by === ReportPeriods.WEEK
  const tickFormat = !weekly && buckets.length <= 8 ? 'ddd D' : 'MMM D'

  return (
    <TileState
      isLoading={isLoading}
      isError={isError}
      isEmpty={total === 0}
      emptyMessage='No deliveries in this window'
      minHeight={220}
    >
      <Box sx={{ flex: 1, minHeight: 220 }}>
        <BarChart
          series={[
            {
              id: 'gallons',
              label: 'Gallons',
              data: buckets.map((bucket) => bucket.gallons),
              color: theme.palette.primary.main,
              valueFormatter: (value, { dataIndex }) => {
                const bucket = buckets[dataIndex]
                const count = bucket
                  ? ` · ${bucket.deliveries} ${bucket.deliveries === 1 ? 'delivery' : 'deliveries'}${bucket.emergency ? ` (${bucket.emergency} emergency)` : ''}`
                  : ''
                return `${formatGallons(value ?? 0)}${count}`
              },
            },
          ]}
          xAxis={[
            {
              scaleType: 'band',
              data: buckets.map((bucket) => bucket.start),
              valueFormatter: (start: string, context) => {
                const bucket = buckets.find((b) => b.start === start)
                if (context.location === 'tick') return dayjs(start).format(tickFormat)
                return weekly && bucket
                  ? `Week of ${dayjs(start).format('MMM D')} – ${dayjs(bucket.end).format('MMM D')}`
                  : dayjs(start).format('ddd, MMM D')
              },
              tickLabelInterval: (_, index) =>
                buckets.length <= 10 || index % Math.ceil(buckets.length / 10) === 0,
            },
          ]}
          yAxis={[{ min: 0, valueFormatter: (value: number) => value.toLocaleString() }]}
          hideLegend
          margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
          borderRadius={4}
        />
      </Box>
    </TileState>
  )
}
