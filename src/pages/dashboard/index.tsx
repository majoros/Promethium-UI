import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import PropaneTankIcon from '@mui/icons-material/PropaneTank'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import RefreshIcon from '@mui/icons-material/Refresh'
import {
  Box,
  Grid,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import { useMemo, useState } from 'react'

import { ReportPeriods } from '@/config/constants'
import { TOOLTIP_MESSAGES } from '@/config/ui'
import { formatCurrency, formatGallons, formatInteger } from '@/utils/formatting'
import { dayjs } from '@/utils/utils'

import DeliveriesChart from './components/DeliveriesChart'
import DriversTile from './components/DriversTile'
import ReceivablesTile from './components/ReceivablesTile'
import RefillTile from './components/RefillTile'
import StatTile from './components/StatTile'
import TileFrame from './components/TileFrame'
import {
  useDeliveriesReport,
  useDriverActivityReport,
  useReceivablesReport,
  useRefillProjectionReport,
} from './hooks'

// The landing page: headline figures and the four reports. The delivery window
// (7 / 30 / 90 days) drives the deliveries chart, the driver table and the
// delivery stat tiles; receivables are always as of today; the refill horizon has
// its own toggle.

const WINDOWS = [7, 30, 90] as const
type Window = (typeof WINDOWS)[number]

const HORIZONS = [14, 30] as const
type Horizon = (typeof HORIZONS)[number]

export default function DashboardPage() {
  const [windowDays, setWindowDays] = useState<Window>(30)
  const [horizon, setHorizon] = useState<Horizon>(14)

  // The server buckets by UTC date, so the window is computed in UTC too; otherwise a
  // late-evening delivery lands on "tomorrow" and drops out of the chart.
  const range = useMemo(() => {
    const end = dayjs.utc()
    const start = end.subtract(windowDays - 1, 'day')
    return { start_on: start.format('YYYY-MM-DD'), end_on: end.format('YYYY-MM-DD') }
  }, [windowDays])

  const deliveries = useDeliveriesReport({
    ...range,
    group_by: windowDays > 31 ? ReportPeriods.WEEK : ReportPeriods.DAY,
  })
  const drivers = useDriverActivityReport(range)
  const receivables = useReceivablesReport()
  const refills = useRefillProjectionReport({ within_days: horizon })

  const isFetching =
    deliveries.isFetching || drivers.isFetching || receivables.isFetching || refills.isFetching

  const refreshAll = () => {
    void Promise.all([
      deliveries.refetch(),
      drivers.refetch(),
      receivables.refetch(),
      refills.refetch(),
    ])
  }

  const windowLabel = `Last ${windowDays} days`
  const overdue = Number(receivables.data?.overdue_balance ?? 0)
  const withoutOrder = refills.data?.tanks_without_order ?? 0

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant='body2' color='text.secondary' sx={{ flex: 1, minWidth: 160 }}>
          {windowLabel}: {dayjs(range.start_on).format('MMM D')} –{' '}
          {dayjs(range.end_on).format('MMM D, YYYY')}
        </Typography>
        <ToggleButtonGroup
          size='small'
          exclusive
          value={windowDays}
          onChange={(_, value: Window | null) => {
            if (value) setWindowDays(value)
          }}
          aria-label='Delivery window'
        >
          {WINDOWS.map((days) => (
            <ToggleButton key={days} value={days} sx={{ px: 1.5 }}>
              {days}d
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Tooltip title={TOOLTIP_MESSAGES.REFRESH_DATA}>
          <span>
            <IconButton onClick={refreshAll} disabled={isFetching} aria-label='Refresh dashboard'>
              <RefreshIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <StatTile
            label='Deliveries'
            value={deliveries.data ? formatInteger(deliveries.data.deliveries) : undefined}
            caption={
              deliveries.data
                ? `${formatInteger(deliveries.data.emergency_deliveries)} emergency · ${windowLabel.toLowerCase()}`
                : undefined
            }
            icon={<LocalShippingIcon fontSize='small' />}
            to='/delivery-orders'
            isLoading={deliveries.isLoading}
            isError={deliveries.isError}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <StatTile
            label='Gallons Delivered'
            value={deliveries.data ? formatGallons(deliveries.data.gallons) : undefined}
            caption={windowLabel}
            icon={<LocalGasStationIcon fontSize='small' />}
            to='/delivery-orders'
            isLoading={deliveries.isLoading}
            isError={deliveries.isError}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <StatTile
            label='Sales'
            value={deliveries.data ? formatCurrency(deliveries.data.sales_amount) : undefined}
            caption={`Before tax · ${windowLabel.toLowerCase()}`}
            icon={<AttachMoneyIcon fontSize='small' />}
            to='/invoices'
            isLoading={deliveries.isLoading}
            isError={deliveries.isError}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <StatTile
            label='Outstanding'
            value={receivables.data ? formatCurrency(receivables.data.balance_due) : undefined}
            caption={
              receivables.data
                ? overdue > 0
                  ? `${formatCurrency(overdue)} overdue · ${formatInteger(receivables.data.open_invoices)} open invoices`
                  : `Nothing overdue · ${formatInteger(receivables.data.open_invoices)} open invoices`
                : undefined
            }
            tone={overdue > 0 ? 'error' : 'default'}
            icon={<ReceiptLongIcon fontSize='small' />}
            to='/invoices'
            isLoading={receivables.isLoading}
            isError={receivables.isError}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 2.4 }}>
          <StatTile
            label='Tanks Due'
            value={refills.data ? formatInteger(refills.data.tanks) : undefined}
            caption={
              refills.data
                ? withoutOrder > 0
                  ? `${formatInteger(withoutOrder)} without an order · next ${horizon} days`
                  : `All have orders · next ${horizon} days`
                : undefined
            }
            tone={withoutOrder > 0 ? 'warning' : 'default'}
            icon={<PropaneTankIcon fontSize='small' />}
            to='/tanks'
            isLoading={refills.isLoading}
            isError={refills.isError}
          />
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <TileFrame
            title='Deliveries'
            subtitle={`Gallons delivered per ${windowDays > 31 ? 'week' : 'day'}, ${windowLabel.toLowerCase()}`}
            to='/delivery-orders'
            linkLabel='Delivery orders'
          >
            <DeliveriesChart
              report={deliveries.data}
              isLoading={deliveries.isLoading}
              isError={deliveries.isError}
            />
          </TileFrame>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <TileFrame title='Driver Activity' subtitle={windowLabel} to='/users' linkLabel='Users'>
            <DriversTile
              report={drivers.data}
              isLoading={drivers.isLoading}
              isError={drivers.isError}
            />
          </TileFrame>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <TileFrame
            title='Receivables'
            subtitle={
              receivables.data
                ? `${formatInteger(receivables.data.customers)} ${receivables.data.customers === 1 ? 'customer' : 'customers'} with a balance, as of ${dayjs(receivables.data.as_of).format('MMM D')}`
                : 'Open invoice balances by customer'
            }
            to='/invoices'
            linkLabel='Invoices'
          >
            <ReceivablesTile
              report={receivables.data}
              isLoading={receivables.isLoading}
              isError={receivables.isError}
            />
          </TileFrame>
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <TileFrame
            title='Due for Refill'
            subtitle={
              refills.data
                ? `${formatGallons(refills.data.estimated_gallons_needed)} needed across ${formatInteger(refills.data.tanks)} ${refills.data.tanks === 1 ? 'tank' : 'tanks'}`
                : 'Tanks projected to run low'
            }
            to='/tanks'
            linkLabel='Tanks'
            actions={
              <ToggleButtonGroup
                size='small'
                exclusive
                value={horizon}
                onChange={(_, value: Horizon | null) => {
                  if (value) setHorizon(value)
                }}
                aria-label='Refill horizon'
              >
                {HORIZONS.map((days) => (
                  <ToggleButton key={days} value={days} sx={{ px: 1, py: 0.25 }}>
                    {days}d
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            }
          >
            <RefillTile
              report={refills.data}
              isLoading={refills.isLoading}
              isError={refills.isError}
            />
          </TileFrame>
        </Grid>
      </Grid>
    </Box>
  )
}
