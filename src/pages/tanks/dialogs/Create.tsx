import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControlLabel,
  Grid,
  Switch,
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
import { OBJECT_LABELS } from '@/config/constants'
import { DATE_DISPLAY_FORMAT } from '@/config/ui'
import { useDialogSetup } from '@/hooks/useDialogSetup'
import { useCreateRow, useEditRow } from '@/hooks/useTableActions'
import type { CustomerProps } from '@/pages/customers/types'
import type { Dayjs } from '@/utils/utils'
import {
  dayjs,
  getFieldHelperText,
  immutableFieldNote,
  submitFormWithValidation,
} from '@/utils/utils'
import { Yup, yup } from '@/utils/validation'

import type { TankCreate, TankProps, TankUpdate } from '../types'

// Types

interface FormValues {
  customer: CustomerProps | null
  label: string
  description: string
  street_address: string
  town: string
  state: string
  postal_code: string
  delivery_instructions: string
  /** Decimals stay as text while editing; the API accepts the string. */
  capacity_gallons: string
  estimated_daily_usage_gallons: string
  last_delivery_on: Dayjs | null
  enabled: boolean
}

interface CreateTankDialogProps {
  readonly action: 'create' | 'edit'
  readonly currentRecord?: MRT_Row<TankProps>
  /** The tank's customer, for the (read-only) customer field when editing. */
  readonly currentCustomer?: CustomerProps
  /** Preselects the customer when creating from a customer's page. */
  readonly defaultCustomer?: CustomerProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

// Constants

const DEFAULT_CAPACITY = '275'

// Validation

const validationSchema = Yup.object({
  customer: Yup.object().nullable().required('Customer is required'),
  label: Yup.string().trim().required('Label is required').max(100, 'Label is too long'),
  description: Yup.string().trim(),
  street_address: yup.streetAddress,
  town: yup.town,
  state: yup.state,
  postal_code: yup.postalCode,
  delivery_instructions: Yup.string().trim(),
  capacity_gallons: yup.requiredGallons,
  estimated_daily_usage_gallons: yup.dailyUsage,
  last_delivery_on: Yup.mixed<Dayjs>()
    .nullable()
    .test('valid-date', 'Enter a valid date', (value) => !value || value.isValid())
    .test(
      'not-future',
      'Last delivery cannot be in the future',
      (value) => !value || !value.isValid() || !value.isAfter(dayjs(), 'day')
    ),
})

// Helpers

function getInitialValues(record?: TankProps, customer?: CustomerProps): FormValues {
  if (!record) {
    return {
      customer: customer ?? null,
      label: '',
      description: '',
      street_address: '',
      town: '',
      state: '',
      postal_code: '',
      delivery_instructions: '',
      capacity_gallons: DEFAULT_CAPACITY,
      estimated_daily_usage_gallons: '',
      last_delivery_on: null,
      enabled: true,
    }
  }
  return {
    customer: customer ?? null,
    label: record.label,
    description: record.description ?? '',
    street_address: record.street_address,
    town: record.town,
    state: record.state,
    postal_code: record.postal_code,
    delivery_instructions: record.delivery_instructions ?? '',
    capacity_gallons: record.capacity_gallons,
    estimated_daily_usage_gallons: record.estimated_daily_usage_gallons ?? '',
    last_delivery_on: record.last_delivery_on ? dayjs(record.last_delivery_on) : null,
    enabled: record.enabled,
  }
}

const orNull = (value: string): string | null => (value.trim() === '' ? null : value.trim())

function buildUpdatePayload(values: FormValues): TankUpdate {
  return {
    label: values.label.trim(),
    description: orNull(values.description),
    street_address: values.street_address.trim(),
    town: values.town.trim(),
    state: values.state.trim().toUpperCase(),
    postal_code: values.postal_code.trim(),
    delivery_instructions: orNull(values.delivery_instructions),
    capacity_gallons: values.capacity_gallons.trim(),
    estimated_daily_usage_gallons: orNull(values.estimated_daily_usage_gallons),
    last_delivery_on: values.last_delivery_on ? values.last_delivery_on.format('YYYY-MM-DD') : null,
    enabled: values.enabled,
  }
}

function buildCreatePayload(values: FormValues, customerPid: string): TankCreate {
  const update = buildUpdatePayload(values)
  return {
    customer_pid: customerPid,
    label: update.label!,
    description: update.description,
    street_address: update.street_address!,
    town: update.town!,
    state: update.state!,
    postal_code: update.postal_code!,
    delivery_instructions: update.delivery_instructions,
    capacity_gallons: update.capacity_gallons!,
    estimated_daily_usage_gallons: update.estimated_daily_usage_gallons,
    last_delivery_on: update.last_delivery_on,
    enabled: update.enabled!,
  }
}

// Component

export default function CreateTankDialog({
  action,
  currentRecord,
  currentCustomer,
  defaultCustomer,
  open,
  onClose,
  onSuccess,
}: CreateTankDialogProps) {
  const { fullScreen, autoFullScreen, manualFullScreen, toggleFullScreen, enqueueSnackbar } =
    useDialogSetup()

  const { mutateAsync: createTank, isPending: isCreating } = useCreateRow<TankProps, TankCreate>({
    path: API_ENDPOINTS.tanks.one,
    object: OBJECT_LABELS.TANK,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const { mutateAsync: editTank, isPending: isEditing } = useEditRow<TankProps, TankUpdate>({
    path: API_ENDPOINTS.tanks.one,
    object: OBJECT_LABELS.TANK,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const isSaving = isCreating || isEditing
  const isEdit = action === 'edit'

  const initialValues = useMemo(
    () => getInitialValues(currentRecord?.original, isEdit ? currentCustomer : defaultCustomer),
    [currentRecord, currentCustomer, defaultCustomer, isEdit]
  )

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        if (isEdit && currentRecord) {
          await editTank({ pid: currentRecord.original.pid, payload: buildUpdatePayload(values) })
        } else if (values.customer) {
          await createTank(buildCreatePayload(values, values.customer.pid))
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
  const addressIsEmpty =
    !formik.values.street_address && !formik.values.town && !formik.values.postal_code

  const useBillingAddress = () => {
    if (!customer) return
    void formik.setValues({
      ...formik.values,
      street_address: customer.street_address,
      town: customer.town,
      state: customer.state,
      postal_code: customer.postal_code,
    })
  }

  const textField = (
    name: Exclude<keyof FormValues, 'customer' | 'last_delivery_on' | 'enabled'>,
    label: string,
    options: {
      required?: boolean
      helper?: string
      autoFocus?: boolean
      multiline?: boolean
      uppercase?: boolean
      inputMode?: 'text' | 'decimal' | 'numeric'
      adornment?: string
    } = {}
  ) => (
    <TextField
      id={`tank-${name}`}
      name={name}
      label={label}
      fullWidth
      variant='outlined'
      required={options.required}
      autoFocus={options.autoFocus}
      multiline={options.multiline}
      rows={options.multiline ? 3 : undefined}
      value={formik.values[name]}
      onChange={(e) => {
        const value = options.uppercase ? e.target.value.toUpperCase() : e.target.value
        void formik.setFieldValue(name, value)
      }}
      onBlur={formik.handleBlur}
      error={Boolean(formik.touched[name] && formik.errors[name])}
      helperText={getFieldHelperText(
        Boolean(formik.touched[name]),
        formik.errors[name],
        options.helper
      )}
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
      data-testid='tanks-create-dialog'
    >
      <DialogTitleWithExpand
        autoFullScreen={autoFullScreen}
        manualFullScreen={manualFullScreen}
        onToggleFullScreen={toggleFullScreen}
      >
        {isEdit ? 'Edit' : 'Create'} {OBJECT_LABELS.TANK}
      </DialogTitleWithExpand>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, sm: 7 }}>
            <CustomerAutocomplete
              id='tank-customer'
              value={customer}
              onChange={(selected) => void formik.setFieldValue('customer', selected, true)}
              onBlur={() => void formik.setFieldTouched('customer', true)}
              required
              disabled={isEdit}
              autoFocus={!isEdit && !defaultCustomer}
              error={Boolean(formik.touched.customer && formik.errors.customer)}
              helperText={
                isEdit
                  ? immutableFieldNote('Customer')
                  : getFieldHelperText(
                      Boolean(formik.touched.customer),
                      formik.errors.customer as string | undefined,
                      'The account billed for deliveries to this tank'
                    )
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 5 }}>
            {textField('label', 'Label', {
              required: true,
              autoFocus: isEdit || Boolean(defaultCustomer),
              helper: 'Unique per customer: "Main house", "Barn"',
            })}
          </Grid>
          <Grid size={12}>
            {textField('description', 'Description', {
              helper: 'Where the tank is and anything the driver should know about it',
            })}
          </Grid>

          <Grid size={12}>
            <Divider>
              <Typography variant='overline' color='text.secondary'>
                Delivery Address
              </Typography>
            </Divider>
          </Grid>
          <Grid size={12}>{textField('street_address', 'Street Address', { required: true })}</Grid>
          <Grid size={{ xs: 12, sm: 6 }}>{textField('town', 'Town', { required: true })}</Grid>
          <Grid size={{ xs: 6, sm: 2 }}>
            {textField('state', 'State', { required: true, uppercase: true })}
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            {textField('postal_code', 'Postal Code', { required: true, inputMode: 'numeric' })}
          </Grid>
          {customer && addressIsEmpty ? (
            <Grid size={12}>
              <Button
                size='small'
                onClick={useBillingAddress}
                data-testid='tank-btn-billing-address'
              >
                Use the customer&apos;s billing address
              </Button>
            </Grid>
          ) : null}
          <Grid size={12}>
            {textField('delivery_instructions', 'Delivery Instructions', {
              multiline: true,
              helper: 'Gate codes, dogs, fill pipe location',
            })}
          </Grid>

          <Grid size={12}>
            <Divider>
              <Typography variant='overline' color='text.secondary'>
                Size and Usage
              </Typography>
            </Divider>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            {textField('capacity_gallons', 'Capacity', {
              required: true,
              inputMode: 'decimal',
              adornment: 'gal',
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            {textField('estimated_daily_usage_gallons', 'Estimated Daily Usage', {
              inputMode: 'decimal',
              adornment: 'gal/day',
              helper: 'Used to project the next refill',
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DatePicker
              label='Last Delivery'
              format={DATE_DISPLAY_FORMAT}
              value={formik.values.last_delivery_on}
              disableFuture
              onChange={(value) => void formik.setFieldValue('last_delivery_on', value, true)}
              slotProps={{
                textField: {
                  id: 'tank-last_delivery_on',
                  fullWidth: true,
                  onBlur: () => void formik.setFieldTouched('last_delivery_on', true),
                  error: Boolean(formik.touched.last_delivery_on && formik.errors.last_delivery_on),
                  helperText: getFieldHelperText(
                    Boolean(formik.touched.last_delivery_on),
                    formik.errors.last_delivery_on as string | undefined,
                    'Date of the most recent delivery'
                  ),
                },
                field: { clearable: true },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', alignItems: 'center' }}>
            <FormControlLabel
              control={
                <Switch
                  id='tank-enabled'
                  checked={formik.values.enabled}
                  onChange={(e) => void formik.setFieldValue('enabled', e.target.checked)}
                />
              }
              label='Enabled'
            />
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
