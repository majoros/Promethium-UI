import {
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { useFormik } from 'formik'
import type { MRT_Row } from 'material-react-table'
import { useMemo } from 'react'

import { CancelButton, SaveButton } from '@/components/Button'
import { DialogTitleWithExpand } from '@/components/dialogs/DialogTitleWithExpand'
import { API_ENDPOINTS } from '@/config/api'
import type { CustomerType } from '@/config/constants'
import { CUSTOMER_TYPE_LABELS, CustomerTypes, OBJECT_LABELS } from '@/config/constants'
import { useDialogSetup } from '@/hooks/useDialogSetup'
import { useCreateRow, useEditRow } from '@/hooks/useTableActions'
import { getFieldHelperText, submitFormWithValidation } from '@/utils/utils'
import { Yup, yup } from '@/utils/validation'

import type { CustomerCreate, CustomerProps, CustomerUpdate } from '../types'

// Types

interface FormValues {
  customer_type: CustomerType
  first_name: string
  last_name: string
  email: string
  phone: string
  street_address: string
  town: string
  state: string
  postal_code: string
  notes: string
  business_name: string
  tax_id: string
  /** Kept as text while editing; '' means not set. */
  payment_terms_days: string
  purchase_order_required: boolean
  enabled: boolean
}

interface CreateCustomerDialogProps {
  readonly action: 'create' | 'edit'
  readonly currentRecord?: MRT_Row<CustomerProps>
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

// Constants

const CUSTOMER_TYPE_OPTIONS = Object.values(CustomerTypes)

// Validation

const validationSchema = Yup.object({
  customer_type: Yup.string().oneOf(CUSTOMER_TYPE_OPTIONS).required('Type is required'),
  first_name: yup.firstName,
  last_name: yup.lastName,
  email: yup.email,
  phone: yup.phone,
  street_address: yup.streetAddress,
  town: yup.town,
  state: yup.state,
  postal_code: yup.postalCode,
  notes: yup.notes,
  business_name: Yup.string()
    .trim()
    .max(255, 'Business name is too long')
    .when('customer_type', {
      is: CustomerTypes.COMMERCIAL,
      then: (schema) => schema.required('Business name is required for commercial accounts'),
    }),
  tax_id: Yup.string().trim().max(64, 'Tax ID is too long'),
  payment_terms_days: Yup.string()
    .trim()
    .matches(/^\d*$/, 'Payment terms must be whole days')
    .test('max', 'Payment terms cannot exceed 120 days', (value) =>
      value ? Number(value) <= 120 : true
    ),
})

// Helpers

function getInitialValues(record?: CustomerProps): FormValues {
  if (!record) {
    return {
      customer_type: CustomerTypes.RESIDENTIAL,
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      street_address: '',
      town: '',
      state: '',
      postal_code: '',
      notes: '',
      business_name: '',
      tax_id: '',
      payment_terms_days: '',
      purchase_order_required: false,
      enabled: true,
    }
  }
  return {
    customer_type: record.customer_type,
    first_name: record.first_name,
    last_name: record.last_name,
    email: record.email ?? '',
    phone: record.phone ?? '',
    street_address: record.street_address,
    town: record.town,
    state: record.state,
    postal_code: record.postal_code,
    notes: record.notes ?? '',
    business_name: record.business_name ?? '',
    tax_id: record.tax_id ?? '',
    payment_terms_days: record.payment_terms_days === null ? '' : String(record.payment_terms_days),
    purchase_order_required: record.purchase_order_required,
    enabled: record.enabled,
  }
}

const orNull = (value: string): string | null => (value.trim() === '' ? null : value.trim())

// Create and Update accept the same fields, so one builder serves both. Commercial-only
// fields are cleared for residential accounts rather than left as stale values.
function buildPayload(values: FormValues): CustomerCreate & CustomerUpdate {
  const isCommercial = values.customer_type === CustomerTypes.COMMERCIAL
  return {
    customer_type: values.customer_type,
    first_name: values.first_name.trim(),
    last_name: values.last_name.trim(),
    email: orNull(values.email),
    phone: orNull(values.phone),
    street_address: values.street_address.trim(),
    town: values.town.trim(),
    state: values.state.trim().toUpperCase(),
    postal_code: values.postal_code.trim(),
    notes: orNull(values.notes),
    business_name: isCommercial ? orNull(values.business_name) : null,
    tax_id: isCommercial ? orNull(values.tax_id) : null,
    payment_terms_days:
      isCommercial && values.payment_terms_days.trim() !== ''
        ? Number(values.payment_terms_days)
        : null,
    purchase_order_required: isCommercial ? values.purchase_order_required : false,
    enabled: values.enabled,
  }
}

// Component

export default function CreateCustomerDialog({
  action,
  currentRecord,
  open,
  onClose,
  onSuccess,
}: CreateCustomerDialogProps) {
  const { fullScreen, autoFullScreen, manualFullScreen, toggleFullScreen, enqueueSnackbar } =
    useDialogSetup()

  const { mutateAsync: createCustomer, isPending: isCreating } = useCreateRow<
    CustomerProps,
    CustomerCreate
  >({
    path: API_ENDPOINTS.customers.one,
    object: OBJECT_LABELS.CUSTOMER,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const { mutateAsync: editCustomer, isPending: isEditing } = useEditRow<
    CustomerProps,
    CustomerUpdate
  >({
    path: API_ENDPOINTS.customers.one,
    object: OBJECT_LABELS.CUSTOMER,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const isSaving = isCreating || isEditing
  const isEdit = action === 'edit'

  const initialValues = useMemo(() => getInitialValues(currentRecord?.original), [currentRecord])

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      const payload = buildPayload(values)
      try {
        if (isEdit && currentRecord) {
          await editCustomer({ pid: currentRecord.original.pid, payload })
        } else {
          await createCustomer(payload)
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

  const isCommercial = formik.values.customer_type === CustomerTypes.COMMERCIAL

  const textField = (
    name: keyof FormValues,
    label: string,
    options: {
      required?: boolean
      helper?: string
      autoFocus?: boolean
      multiline?: boolean
      uppercase?: boolean
      inputMode?: 'text' | 'email' | 'tel' | 'numeric'
      disabled?: boolean
    } = {}
  ) => (
    <TextField
      id={`customer-${name}`}
      name={name}
      label={label}
      fullWidth
      variant='outlined'
      required={options.required}
      autoFocus={options.autoFocus}
      multiline={options.multiline}
      rows={options.multiline ? 3 : undefined}
      disabled={options.disabled}
      value={formik.values[name]}
      onChange={(e) => {
        const value = options.uppercase ? e.target.value.toUpperCase() : e.target.value
        void formik.setFieldValue(name, value)
      }}
      onBlur={formik.handleBlur}
      error={Boolean(formik.touched[name] && formik.errors[name])}
      helperText={getFieldHelperText(
        Boolean(formik.touched[name]),
        formik.errors[name] as string | undefined,
        options.helper
      )}
      autoComplete='off'
      slotProps={{ htmlInput: { 'aria-label': label, 'inputMode': options.inputMode } }}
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
      data-testid='customers-create-dialog'
    >
      <DialogTitleWithExpand
        autoFullScreen={autoFullScreen}
        manualFullScreen={manualFullScreen}
        onToggleFullScreen={toggleFullScreen}
      >
        {isEdit ? 'Edit' : 'Create'} {OBJECT_LABELS.CUSTOMER}
      </DialogTitleWithExpand>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControl
              fullWidth
              required
              error={Boolean(formik.touched.customer_type && formik.errors.customer_type)}
            >
              <InputLabel id='customer-type-label'>Type</InputLabel>
              <Select
                labelId='customer-type-label'
                id='customer-customer_type'
                name='customer_type'
                label='Type'
                value={formik.values.customer_type}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {CUSTOMER_TYPE_OPTIONS.map((type) => (
                  <MenuItem key={type} value={type}>
                    {CUSTOMER_TYPE_LABELS[type]}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>
                {getFieldHelperText(
                  Boolean(formik.touched.customer_type),
                  formik.errors.customer_type,
                  isCommercial ? 'Billed on account terms' : 'Billed per delivery'
                )}
              </FormHelperText>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            {textField('first_name', 'First Name', {
              required: true,
              autoFocus: true,
              helper: isCommercial ? 'Primary contact' : undefined,
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            {textField('last_name', 'Last Name', {
              required: true,
              helper: isCommercial ? 'Primary contact' : undefined,
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            {textField('email', 'Email', { inputMode: 'email' })}
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>{textField('phone', 'Phone', { inputMode: 'tel' })}</Grid>

          <Grid size={12}>
            <Divider>
              <Typography variant='overline' color='text.secondary'>
                Billing Address
              </Typography>
            </Divider>
          </Grid>
          <Grid size={12}>
            {textField('street_address', 'Street Address', {
              required: true,
              helper: 'Delivery addresses are set on each tank',
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>{textField('town', 'Town', { required: true })}</Grid>
          <Grid size={{ xs: 6, sm: 2 }}>
            {textField('state', 'State', { required: true, uppercase: true })}
          </Grid>
          <Grid size={{ xs: 6, sm: 4 }}>
            {textField('postal_code', 'Postal Code', { required: true, inputMode: 'numeric' })}
          </Grid>

          {isCommercial ? (
            <>
              <Grid size={12}>
                <Divider>
                  <Typography variant='overline' color='text.secondary'>
                    Commercial Account
                  </Typography>
                </Divider>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                {textField('business_name', 'Business Name', { required: true })}
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>{textField('tax_id', 'Tax ID')}</Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                {textField('payment_terms_days', 'Payment Terms (days)', {
                  inputMode: 'numeric',
                  helper: 'Net days until an invoice is due; 0 for due on receipt',
                })}
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Switch
                      id='customer-purchase_order_required'
                      checked={formik.values.purchase_order_required}
                      onChange={(e) =>
                        void formik.setFieldValue('purchase_order_required', e.target.checked)
                      }
                    />
                  }
                  label='Purchase order required'
                />
              </Grid>
            </>
          ) : null}

          <Grid size={12}>
            {textField('notes', 'Notes', {
              multiline: true,
              helper: 'Account notes for the office; delivery instructions go on the tank',
            })}
          </Grid>
          <Grid size={12}>
            <FormControlLabel
              control={
                <Switch
                  id='customer-enabled'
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
