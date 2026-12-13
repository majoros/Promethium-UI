import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import { useFormik } from 'formik'
import { useMemo } from 'react'
import { useSnackbar } from 'notistack'

import { CancelButton } from '@/components/Button'
import { API_ENDPOINTS } from '@/config/api'
import { OBJECT_LABELS } from '@/config/constants'
import { DATETIME_DISPLAY_FORMAT } from '@/config/ui'
import { useRowAction } from '@/hooks/useTableActions'
import {
  customerDisplayName,
  formatCurrency,
  formatGallons,
  formatPricePerGallon,
} from '@/utils/formatting'
import type { Dayjs } from '@/utils/utils'
import { dayjs, getFieldHelperText, submitFormWithValidation } from '@/utils/utils'
import { Yup, yup } from '@/utils/validation'

import type { DeliveryOrderComplete, DeliveryOrderProps } from '../types'

// Record what was delivered. Moves a DISPATCHED order to DELIVERED, updates the
// tank's last delivery date and, by default, raises the invoice.

interface FormValues {
  delivered_gallons: string
  delivered_at: Dayjs | null
  delivery_notes: string
  create_invoice: boolean
}

interface CompleteDeliveryOrderDialogProps {
  readonly order: DeliveryOrderProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

const validationSchema = Yup.object({
  delivered_gallons: yup.requiredGallons,
  delivered_at: Yup.mixed<Dayjs>()
    .nullable()
    .required('Delivery time is required')
    .test('valid-date', 'Enter a valid date and time', (value) => !value || value.isValid())
    .test(
      'not-future',
      'Delivery time cannot be in the future',
      (value) => !value || !value.isValid() || !value.isAfter(dayjs())
    ),
  delivery_notes: Yup.string().trim(),
  create_invoice: Yup.boolean(),
})

export default function CompleteDeliveryOrderDialog({
  order,
  open,
  onClose,
  onSuccess,
}: CompleteDeliveryOrderDialogProps) {
  const { enqueueSnackbar } = useSnackbar()

  const { mutateAsync: complete, isPending } = useRowAction<
    DeliveryOrderProps,
    DeliveryOrderComplete
  >({
    path: API_ENDPOINTS.deliveryOrders.complete,
    object: OBJECT_LABELS.DELIVERY_ORDER,
    action: 'completed',
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  // dayjs() is read when the dialog opens so "now" is the moment the dispatcher
  // started recording the delivery, not the moment the component first mounted.
  const initialValues = useMemo<FormValues>(
    () => ({
      delivered_gallons: order.requested_gallons,
      delivered_at: open ? dayjs() : null,
      delivery_notes: order.delivery_notes ?? '',
      create_invoice: true,
    }),
    [order, open]
  )

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        const notes = values.delivery_notes.trim()
        await complete({
          pid: order.pid,
          payload: {
            delivered_gallons: values.delivered_gallons.trim(),
            delivered_at: values.delivered_at!.toISOString(),
            delivery_notes: notes === (order.delivery_notes ?? '') ? undefined : notes || null,
            create_invoice: values.create_invoice,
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

  const delivered = Number(formik.values.delivered_gallons)
  const total = Number.isFinite(delivered) ? delivered * Number(order.price_per_gallon) : NaN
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
      data-testid='delivery-orders-complete-dialog'
    >
      <DialogTitle>Complete {order.order_number}</DialogTitle>
      <DialogContent>
        <Alert severity='info' sx={{ mb: 2 }}>
          {customerDisplayName(order.customer)}
          {order.tank ? ` · ${order.tank.label}` : ''} · requested{' '}
          {formatGallons(order.requested_gallons)} at {formatPricePerGallon(order.price_per_gallon)}
        </Alert>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              id='complete-delivered_gallons'
              name='delivered_gallons'
              label='Delivered Gallons'
              fullWidth
              required
              autoFocus
              value={formik.values.delivered_gallons}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('delivered_gallons')}
              helperText={helper(
                'delivered_gallons',
                Number.isFinite(total) && total > 0 ? `Invoice total ${formatCurrency(total)}` : ' '
              )}
              autoComplete='off'
              slotProps={{
                htmlInput: { inputMode: 'decimal' },
                input: {
                  endAdornment: (
                    <Typography variant='body2' color='text.secondary'>
                      gal
                    </Typography>
                  ),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DateTimePicker
              label='Delivered At'
              format={DATETIME_DISPLAY_FORMAT}
              value={formik.values.delivered_at}
              disableFuture
              onChange={(value) => void formik.setFieldValue('delivered_at', value, true)}
              slotProps={{
                textField: {
                  id: 'complete-delivered_at',
                  fullWidth: true,
                  required: true,
                  onBlur: () => void formik.setFieldTouched('delivered_at', true),
                  error: fieldError('delivered_at'),
                  helperText: helper('delivered_at'),
                },
              }}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              id='complete-delivery_notes'
              name='delivery_notes'
              label='Delivery Notes'
              fullWidth
              multiline
              rows={3}
              value={formik.values.delivery_notes}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              helperText={helper('delivery_notes', 'Notes from the driver')}
            />
          </Grid>
          <Grid size={12}>
            <FormControlLabel
              control={
                <Switch
                  id='complete-create_invoice'
                  checked={formik.values.create_invoice}
                  onChange={(e) => void formik.setFieldValue('create_invoice', e.target.checked)}
                />
              }
              label='Raise the invoice from the delivered gallons'
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={handleClose} disabled={isPending} />
        <Button
          variant='contained'
          color='success'
          startIcon={<CheckCircleIcon />}
          onClick={() => void submitFormWithValidation(formik)}
          disabled={isPending}
          data-testid='btn-complete'
        >
          Complete Delivery
        </Button>
      </DialogActions>
    </Dialog>
  )
}
