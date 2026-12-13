import {
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { useFormik } from 'formik'
import type { MRT_Row } from 'material-react-table'
import { useMemo } from 'react'

import { CancelButton, SaveButton } from '@/components/Button'
import CustomerAutocomplete from '@/components/CustomerAutocomplete'
import { DialogTitleWithExpand } from '@/components/dialogs/DialogTitleWithExpand'
import { API_ENDPOINTS } from '@/config/api'
import type { OrderType } from '@/config/constants'
import { OBJECT_LABELS, ORDER_TYPE_LABELS, OrderTypes } from '@/config/constants'
import { DATE_DISPLAY_FORMAT, FALLBACK_MESSAGES } from '@/config/ui'
import { useDialogSetup } from '@/hooks/useDialogSetup'
import { useCreateRow, useEditRow } from '@/hooks/useTableActions'
import type { CustomerProps } from '@/pages/customers/types'
import type { TankProps } from '@/pages/tanks/types'
import { useTruckOptions } from '@/pages/trucks/hooks'
import { useDriverOptions } from '@/pages/users/hooks'
import { formatAddress, formatGallons, personFullName } from '@/utils/formatting'
import type { Dayjs } from '@/utils/utils'
import {
  dayjs,
  getFieldHelperText,
  immutableFieldNote,
  submitFormWithValidation,
} from '@/utils/utils'
import { Yup, yup } from '@/utils/validation'

import type { DeliveryOrderCreate, DeliveryOrderProps, DeliveryOrderUpdate } from '../types'

// Types

interface FormValues {
  customer: CustomerProps | null
  /** Selected tank pid; '' until one is chosen. */
  tank_pid: string
  order_type: OrderType
  /** Decimals stay as text while editing; the API accepts the string. */
  requested_gallons: string
  price_per_gallon: string
  scheduled_on: Dayjs | null
  /** '' means unassigned. */
  driver_pid: string
  truck_pid: string
  delivery_notes: string
}

interface CreateDeliveryOrderDialogProps {
  readonly action: 'create' | 'edit'
  readonly currentRecord?: MRT_Row<DeliveryOrderProps>
  /** Preselects the customer when creating from a customer's page. */
  readonly defaultCustomer?: CustomerProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

// Validation

const validationSchema = Yup.object({
  customer: Yup.object().nullable().required('Customer is required'),
  tank_pid: Yup.string().required('Tank is required'),
  order_type: Yup.string().oneOf(Object.values(OrderTypes)).required(),
  requested_gallons: yup.requiredGallons,
  price_per_gallon: yup.pricePerGallon,
  scheduled_on: Yup.mixed<Dayjs>()
    .nullable()
    .test('valid-date', 'Enter a valid date', (value) => !value || value.isValid())
    .test(
      'not-past',
      'Scheduled date cannot be in the past',
      (value) => !value || !value.isValid() || !value.isBefore(dayjs(), 'day')
    ),
  driver_pid: Yup.string(),
  truck_pid: Yup.string(),
  delivery_notes: Yup.string().trim(),
})

// Helpers

function getInitialValues(record?: DeliveryOrderProps, customer?: CustomerProps): FormValues {
  if (!record) {
    return {
      customer: customer ?? null,
      tank_pid: '',
      order_type: OrderTypes.WILL_CALL,
      requested_gallons: '',
      price_per_gallon: '',
      scheduled_on: null,
      driver_pid: '',
      truck_pid: '',
      delivery_notes: '',
    }
  }
  return {
    customer: record.customer,
    tank_pid: record.tank_pid,
    order_type: record.order_type,
    requested_gallons: record.requested_gallons,
    price_per_gallon: record.price_per_gallon,
    scheduled_on: record.scheduled_on ? dayjs(record.scheduled_on) : null,
    driver_pid: record.driver_pid ?? '',
    truck_pid: record.truck_pid ?? '',
    delivery_notes: record.delivery_notes ?? '',
  }
}

const orNull = (value: string): string | null => (value.trim() === '' ? null : value.trim())

type UpdateFields = Required<DeliveryOrderUpdate>

function toUpdateFields(values: FormValues): UpdateFields {
  return {
    order_type: values.order_type,
    tank_pid: values.tank_pid,
    driver_pid: orNull(values.driver_pid),
    truck_pid: orNull(values.truck_pid),
    requested_gallons: values.requested_gallons.trim(),
    price_per_gallon: values.price_per_gallon.trim(),
    scheduled_on: values.scheduled_on ? values.scheduled_on.format('YYYY-MM-DD') : null,
    delivery_notes: orNull(values.delivery_notes),
  }
}

/**
 * Only the fields that changed. The server validates every field it receives (for
 * example that scheduled_on is not in the past), so an untouched field on an order
 * that was scheduled for yesterday must not be sent back.
 */
function buildUpdatePayload(values: FormValues, initial: FormValues): DeliveryOrderUpdate {
  const next = toUpdateFields(values)
  const prev = toUpdateFields(initial)
  const payload: Record<string, unknown> = {}
  ;(Object.keys(next) as (keyof UpdateFields)[]).forEach((key) => {
    if (next[key] !== prev[key]) payload[key] = next[key]
  })
  return payload as DeliveryOrderUpdate
}

function buildCreatePayload(values: FormValues, customerPid: string): DeliveryOrderCreate {
  const fields = toUpdateFields(values)
  return {
    customer_pid: customerPid,
    tank_pid: fields.tank_pid!,
    order_type: fields.order_type!,
    driver_pid: fields.driver_pid,
    truck_pid: fields.truck_pid,
    requested_gallons: fields.requested_gallons!,
    price_per_gallon: fields.price_per_gallon!,
    scheduled_on: fields.scheduled_on,
    delivery_notes: fields.delivery_notes,
  }
}

const tankOptions = (customer: CustomerProps | null, currentTankPid: string): TankProps[] =>
  (customer?.tanks ?? []).filter((tank) => tank.enabled || tank.pid === currentTankPid)

// Component

export default function CreateDeliveryOrderDialog({
  action,
  currentRecord,
  defaultCustomer,
  open,
  onClose,
  onSuccess,
}: CreateDeliveryOrderDialogProps) {
  const { fullScreen, autoFullScreen, manualFullScreen, toggleFullScreen, enqueueSnackbar } =
    useDialogSetup()
  const { drivers, isLoading: driversLoading } = useDriverOptions({ enabled: open })
  const { trucks, isLoading: trucksLoading } = useTruckOptions({ enabled: open })

  const { mutateAsync: createOrder, isPending: isCreating } = useCreateRow<
    DeliveryOrderProps,
    DeliveryOrderCreate
  >({
    path: API_ENDPOINTS.deliveryOrders.one,
    object: OBJECT_LABELS.DELIVERY_ORDER,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const { mutateAsync: editOrder, isPending: isEditing } = useEditRow<
    DeliveryOrderProps,
    DeliveryOrderUpdate
  >({
    path: API_ENDPOINTS.deliveryOrders.one,
    object: OBJECT_LABELS.DELIVERY_ORDER,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const isSaving = isCreating || isEditing
  const isEdit = action === 'edit'

  const initialValues = useMemo(
    () => getInitialValues(currentRecord?.original, isEdit ? undefined : defaultCustomer),
    [currentRecord, defaultCustomer, isEdit]
  )

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        if (isEdit && currentRecord) {
          const payload = buildUpdatePayload(values, initialValues)
          if (Object.keys(payload).length > 0) {
            await editOrder({ pid: currentRecord.original.pid, payload })
          }
        } else if (values.customer) {
          await createOrder(buildCreatePayload(values, values.customer.pid))
        }
        handleClose()
      } catch {
        // apiFetch has shown the error; keep the dialog open so the user can fix the form.
      }
    },
  })

  const handleClose = () => {
    formik.resetForm()
    onClose()
  }

  const customer = formik.values.customer
  const tanks = tankOptions(customer, formik.values.tank_pid)
  const requested = Number(formik.values.requested_gallons)

  const handleCustomerChange = (selected: CustomerProps | null) => {
    const enabledTanks = tankOptions(selected, '')
    void formik.setValues({
      ...formik.values,
      customer: selected,
      // One tank is the common case; pick it so the form is one step shorter.
      tank_pid: enabledTanks.length === 1 ? enabledTanks[0].pid : '',
    })
  }

  const fieldError = (name: keyof FormValues) =>
    Boolean(formik.touched[name] && formik.errors[name])
  const helper = (name: keyof FormValues, text?: string) =>
    getFieldHelperText(Boolean(formik.touched[name]), formik.errors[name] as string, text)

  const textField = (
    name: 'requested_gallons' | 'price_per_gallon' | 'delivery_notes',
    label: string,
    options: {
      required?: boolean
      helper?: string
      multiline?: boolean
      inputMode?: 'text' | 'decimal'
      adornment?: string
    } = {}
  ) => (
    <TextField
      id={`order-${name}`}
      name={name}
      label={label}
      fullWidth
      required={options.required}
      multiline={options.multiline}
      rows={options.multiline ? 3 : undefined}
      value={formik.values[name]}
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      error={fieldError(name)}
      helperText={helper(name, options.helper)}
      autoComplete='off'
      slotProps={{
        htmlInput: { 'aria-label': label, 'inputMode': options.inputMode },
        input: options.adornment
          ? {
              endAdornment: (
                <Typography variant='body2' color='text.secondary'>
                  {options.adornment}
                </Typography>
              ),
            }
          : undefined,
      }}
    />
  )

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth='md'
      fullScreen={fullScreen}
      disableRestoreFocus
      data-testid='delivery-orders-create-dialog'
    >
      <DialogTitleWithExpand
        autoFullScreen={autoFullScreen}
        manualFullScreen={manualFullScreen}
        onToggleFullScreen={toggleFullScreen}
      >
        {isEdit
          ? `Edit ${OBJECT_LABELS.DELIVERY_ORDER} ${currentRecord?.original.order_number ?? ''}`
          : `Create ${OBJECT_LABELS.DELIVERY_ORDER}`}
      </DialogTitleWithExpand>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CustomerAutocomplete
              id='order-customer'
              value={customer}
              onChange={handleCustomerChange}
              onBlur={() => void formik.setFieldTouched('customer', true)}
              required
              disabled={isEdit}
              autoFocus={!isEdit && !defaultCustomer}
              error={fieldError('customer')}
              helperText={
                isEdit
                  ? immutableFieldNote('Customer')
                  : helper('customer', 'The account billed for this delivery')
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              id='order-tank_pid'
              name='tank_pid'
              select
              label='Tank'
              fullWidth
              required
              disabled={!customer}
              value={formik.values.tank_pid}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('tank_pid')}
              helperText={helper(
                'tank_pid',
                !customer
                  ? 'Choose a customer first'
                  : tanks.length === 0
                    ? 'This customer has no enabled tanks'
                    : 'The tank receiving the delivery'
              )}
            >
              {tanks.map((tank) => (
                <MenuItem key={tank.pid} value={tank.pid}>
                  <Stack sx={{ minWidth: 0 }}>
                    <Typography variant='body2' noWrap>
                      {tank.label}
                      {!tank.enabled ? ' (disabled)' : ''}
                    </Typography>
                    <Typography variant='caption' color='text.secondary' noWrap>
                      {formatAddress(tank)} · {formatGallons(tank.capacity_gallons)}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              id='order-order_type'
              name='order_type'
              select
              label='Order Type'
              fullWidth
              required
              value={formik.values.order_type}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('order_type')}
              helperText={helper('order_type', 'Emergency deliveries carry a surcharge')}
            >
              {Object.values(OrderTypes).map((type) => (
                <MenuItem key={type} value={type}>
                  {ORDER_TYPE_LABELS[type]}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            {textField('requested_gallons', 'Requested', {
              required: true,
              inputMode: 'decimal',
              adornment: 'gal',
              helper: 'Minimum 100 gal residential, 200 gal commercial',
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            {textField('price_per_gallon', 'Price', {
              required: true,
              inputMode: 'decimal',
              adornment: '$/gal',
              helper: 'Posted price when the order was placed',
            })}
          </Grid>

          <Grid size={12}>
            <Divider>
              <Typography variant='overline' color='text.secondary'>
                Scheduling (optional)
              </Typography>
            </Divider>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <DatePicker
              label='Scheduled On'
              format={DATE_DISPLAY_FORMAT}
              value={formik.values.scheduled_on}
              disablePast
              onChange={(value) => void formik.setFieldValue('scheduled_on', value, true)}
              slotProps={{
                textField: {
                  id: 'order-scheduled_on',
                  fullWidth: true,
                  onBlur: () => void formik.setFieldTouched('scheduled_on', true),
                  error: fieldError('scheduled_on'),
                  helperText: helper('scheduled_on', 'Planned delivery date'),
                },
                field: { clearable: true },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              id='order-driver_pid'
              name='driver_pid'
              select
              label='Driver'
              fullWidth
              value={formik.values.driver_pid}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={driversLoading}
              helperText={helper(
                'driver_pid',
                isEdit
                  ? 'Assigned driver'
                  : 'With a date and truck, the order is created as Scheduled'
              )}
            >
              <MenuItem value=''>
                <em>{FALLBACK_MESSAGES.UNASSIGNED}</em>
              </MenuItem>
              {drivers.map((driver) => (
                <MenuItem key={driver.pid} value={driver.pid}>
                  {personFullName(driver) ?? driver.email}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              id='order-truck_pid'
              name='truck_pid'
              select
              label='Truck'
              fullWidth
              value={formik.values.truck_pid}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={trucksLoading}
              helperText={helper('truck_pid', 'Must be able to carry the requested gallons')}
            >
              <MenuItem value=''>
                <em>{FALLBACK_MESSAGES.UNASSIGNED}</em>
              </MenuItem>
              {trucks.map((truck) => {
                const tooSmall = requested > 0 && Number(truck.capacity_gallons) < requested
                return (
                  <MenuItem key={truck.pid} value={truck.pid} disabled={tooSmall}>
                    {truck.truck_number} · {formatGallons(truck.capacity_gallons)}
                    {tooSmall ? ' (too small)' : ''}
                  </MenuItem>
                )
              })}
            </TextField>
          </Grid>
          <Grid size={12}>
            {textField('delivery_notes', 'Delivery Notes', {
              multiline: true,
              helper: 'Notes for the driver',
            })}
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={handleClose} disabled={isSaving} />
        <SaveButton onClick={() => void submitFormWithValidation(formik)} disabled={isSaving} />
      </DialogActions>
    </Dialog>
  )
}
