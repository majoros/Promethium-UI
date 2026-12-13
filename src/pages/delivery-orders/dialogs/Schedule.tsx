import EventIcon from '@mui/icons-material/Event'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { useFormik } from 'formik'
import { useMemo } from 'react'
import { useSnackbar } from 'notistack'

import { CancelButton } from '@/components/Button'
import { API_ENDPOINTS } from '@/config/api'
import { OBJECT_LABELS, OrderStatuses } from '@/config/constants'
import { DATE_DISPLAY_FORMAT } from '@/config/ui'
import { useRowAction } from '@/hooks/useTableActions'
import { useTruckOptions } from '@/pages/trucks/hooks'
import { useDriverOptions } from '@/pages/users/hooks'
import { customerDisplayName, formatGallons, personFullName } from '@/utils/formatting'
import type { Dayjs } from '@/utils/utils'
import { dayjs, getFieldHelperText, submitFormWithValidation } from '@/utils/utils'
import { Yup } from '@/utils/validation'

import type { DeliveryOrderProps, DeliveryOrderSchedule } from '../types'

// Assign a day, driver and truck. Moves a PENDING order to SCHEDULED, or re-plans
// an order that is already SCHEDULED.

interface FormValues {
  scheduled_on: Dayjs | null
  driver_pid: string
  truck_pid: string
}

interface ScheduleDeliveryOrderDialogProps {
  readonly order: DeliveryOrderProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

const validationSchema = Yup.object({
  scheduled_on: Yup.mixed<Dayjs>()
    .nullable()
    .required('Delivery date is required')
    .test('valid-date', 'Enter a valid date', (value) => !value || value.isValid())
    .test(
      'not-past',
      'Delivery date cannot be in the past',
      (value) => !value || !value.isValid() || !value.isBefore(dayjs(), 'day')
    ),
  driver_pid: Yup.string().required('Driver is required'),
  truck_pid: Yup.string().required('Truck is required'),
})

export default function ScheduleDeliveryOrderDialog({
  order,
  open,
  onClose,
  onSuccess,
}: ScheduleDeliveryOrderDialogProps) {
  const { enqueueSnackbar } = useSnackbar()
  const { drivers, isLoading: driversLoading } = useDriverOptions({ enabled: open })
  const { trucks, isLoading: trucksLoading } = useTruckOptions({ enabled: open })
  const isReschedule = order.status === OrderStatuses.SCHEDULED

  const { mutateAsync: schedule, isPending } = useRowAction<
    DeliveryOrderProps,
    DeliveryOrderSchedule
  >({
    path: API_ENDPOINTS.deliveryOrders.schedule,
    object: OBJECT_LABELS.DELIVERY_ORDER,
    action: isReschedule ? 'rescheduled' : 'scheduled',
    verb: isReschedule ? 'reschedule' : 'schedule',
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const initialValues = useMemo<FormValues>(
    () => ({
      scheduled_on: order.scheduled_on ? dayjs(order.scheduled_on) : null,
      driver_pid: order.driver_pid ?? '',
      truck_pid: order.truck_pid ?? '',
    }),
    [order]
  )

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        await schedule({
          pid: order.pid,
          payload: {
            scheduled_on: values.scheduled_on!.format('YYYY-MM-DD'),
            driver_pid: values.driver_pid,
            truck_pid: values.truck_pid,
          },
        })
        handleClose()
      } catch {
        // apiFetch has shown the error; keep the dialog open.
      }
    },
  })

  const handleClose = () => {
    formik.resetForm()
    onClose()
  }

  const requested = Number(order.requested_gallons)
  const fieldError = (name: keyof FormValues) =>
    Boolean(formik.touched[name] && formik.errors[name])
  const helper = (name: keyof FormValues, text?: string) =>
    getFieldHelperText(Boolean(formik.touched[name]), formik.errors[name] as string, text)

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth='sm'
      disableRestoreFocus
      data-testid='delivery-orders-schedule-dialog'
    >
      <DialogTitle>
        {isReschedule ? 'Reschedule' : 'Schedule'} {order.order_number}
      </DialogTitle>
      <DialogContent>
        <Alert severity='info' sx={{ mb: 2 }}>
          {formatGallons(order.requested_gallons)} for {customerDisplayName(order.customer)}
          {order.tank ? ` · ${order.tank.label}` : ''}
        </Alert>
        <Grid container spacing={2}>
          <Grid size={12}>
            <DatePicker
              label='Delivery Date'
              format={DATE_DISPLAY_FORMAT}
              value={formik.values.scheduled_on}
              disablePast
              autoFocus
              onChange={(value) => void formik.setFieldValue('scheduled_on', value, true)}
              slotProps={{
                textField: {
                  id: 'schedule-scheduled_on',
                  fullWidth: true,
                  required: true,
                  onBlur: () => void formik.setFieldTouched('scheduled_on', true),
                  error: fieldError('scheduled_on'),
                  helperText: helper('scheduled_on'),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              id='schedule-driver_pid'
              name='driver_pid'
              select
              label='Driver'
              fullWidth
              required
              disabled={driversLoading}
              value={formik.values.driver_pid}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('driver_pid')}
              helperText={helper(
                'driver_pid',
                drivers.length === 0 && !driversLoading ? 'No enabled drivers' : undefined
              )}
            >
              {drivers.map((driver) => (
                <MenuItem key={driver.pid} value={driver.pid}>
                  {personFullName(driver) ?? driver.email}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              id='schedule-truck_pid'
              name='truck_pid'
              select
              label='Truck'
              fullWidth
              required
              disabled={trucksLoading}
              value={formik.values.truck_pid}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('truck_pid')}
              helperText={helper('truck_pid', 'Must carry the requested gallons')}
            >
              {trucks.map((truck) => {
                const tooSmall = Number(truck.capacity_gallons) < requested
                return (
                  <MenuItem key={truck.pid} value={truck.pid} disabled={tooSmall}>
                    {truck.truck_number} · {formatGallons(truck.capacity_gallons)}
                    {tooSmall ? ' (too small)' : ''}
                  </MenuItem>
                )
              })}
            </TextField>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={handleClose} disabled={isPending} />
        <Button
          variant='contained'
          startIcon={<EventIcon />}
          onClick={() => void submitFormWithValidation(formik)}
          disabled={isPending}
          data-testid='btn-schedule'
        >
          {isReschedule ? 'Reschedule' : 'Schedule'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
