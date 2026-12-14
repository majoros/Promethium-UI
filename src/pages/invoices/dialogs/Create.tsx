import {
  Dialog,
  DialogActions,
  DialogContent,
  Grid,
  InputAdornment,
  TextField,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { useFormik } from 'formik'
import type { MRT_Row } from 'material-react-table'
import { useMemo } from 'react'

import { CancelButton, SaveButton } from '@/components/Button'
import CustomerAutocomplete from '@/components/CustomerAutocomplete'
import DeliveryOrderAutocomplete from '@/components/DeliveryOrderAutocomplete'
import { DialogTitleWithExpand } from '@/components/dialogs/DialogTitleWithExpand'
import { API_ENDPOINTS } from '@/config/api'
import { OBJECT_LABELS } from '@/config/constants'
import { DATE_DISPLAY_FORMAT, DISABLED_MESSAGES } from '@/config/ui'
import { useDialogSetup } from '@/hooks/useDialogSetup'
import { useCreateRow, useEditRow } from '@/hooks/useTableActions'
import type { CustomerProps } from '@/pages/customers/types'
import { orderSubtotal, unitPrice } from '@/pages/delivery-orders/helpers'
import { useUninvoicedOrders } from '@/pages/delivery-orders/hooks'
import type { DeliveryOrderProps } from '@/pages/delivery-orders/types'
import { formatCurrency, formatGallons, formatPricePerGallon } from '@/utils/formatting'
import type { Dayjs } from '@/utils/utils'
import {
  dayjs,
  getFieldHelperText,
  immutableFieldNote,
  submitFormWithValidation,
} from '@/utils/utils'
import { Yup, yup } from '@/utils/validation'

import { canEditAmounts } from '../helpers'
import type { InvoiceCreate, InvoiceProps, InvoiceUpdate } from '../types'

// Create an invoice, or edit the dates, amounts and notes of an existing one.
// Invoices for deliveries are normally raised by completing the order; the optional
// order picker covers deliveries completed with that switched off, prefilling the
// subtotal the way the server would have billed it. The server derives status from
// payments, so it is not editable.

// Types

interface FormValues {
  customer: CustomerProps | null
  /** Create only: the delivery being billed, if any. Fixed once the invoice exists. */
  order: DeliveryOrderProps | null
  issued_on: Dayjs | null
  due_on: Dayjs | null
  /** Decimals stay as text while editing; the API accepts the string. */
  subtotal: string
  tax: string
  notes: string
}

interface CreateInvoiceDialogProps {
  readonly action: 'create' | 'edit'
  readonly currentRecord?: MRT_Row<InvoiceProps>
  /** Resolved customer of the record being edited (the invoice only carries the id). */
  readonly currentCustomer?: CustomerProps
  /** Preselects the customer when creating from a customer's page. */
  readonly defaultCustomer?: CustomerProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

// Validation

const validDate = (value: Dayjs | null | undefined) => !value || value.isValid()

const validationSchema = Yup.object({
  customer: Yup.object().nullable().required('Customer is required'),
  order: Yup.object().nullable(),
  issued_on: Yup.mixed<Dayjs>().nullable().test('valid-date', 'Enter a valid date', validDate),
  due_on: Yup.mixed<Dayjs>()
    .nullable()
    .test('valid-date', 'Enter a valid date', validDate)
    .test('after-issued', 'Due date cannot be before the issue date', function (value) {
      const issued = (this.parent as FormValues).issued_on ?? dayjs()
      return !value || !value.isValid() || !value.isBefore(issued, 'day')
    }),
  subtotal: yup.requiredMoney,
  tax: yup.money,
  notes: yup.notes,
})

// Helpers

function getInitialValues(record?: InvoiceProps, customer?: CustomerProps): FormValues {
  if (!record) {
    return {
      customer: customer ?? null,
      order: null,
      issued_on: dayjs(),
      due_on: null,
      subtotal: '',
      tax: '0.00',
      notes: '',
    }
  }
  return {
    customer: customer ?? null,
    order: null,
    issued_on: record.issued_on ? dayjs(record.issued_on) : null,
    due_on: record.due_on ? dayjs(record.due_on) : null,
    subtotal: record.subtotal,
    tax: record.tax,
    notes: record.notes ?? '',
  }
}

const orNull = (value: string): string | null => (value.trim() === '' ? null : value.trim())
const toDate = (value: Dayjs | null): string | null =>
  value && value.isValid() ? value.format('YYYY-MM-DD') : null
const toMoney = (value: string): string => Number(value.trim() === '' ? 0 : value).toFixed(2)

type UpdateFields = Required<Omit<InvoiceUpdate, 'status'>>

function toUpdateFields(values: FormValues): UpdateFields {
  return {
    due_on: toDate(values.due_on),
    subtotal: toMoney(values.subtotal),
    tax: toMoney(values.tax),
    notes: orNull(values.notes),
  }
}

/** Only the fields that changed: the server rejects amounts once a payment exists. */
function buildUpdatePayload(values: FormValues, initial: FormValues): InvoiceUpdate {
  const next = toUpdateFields(values)
  const prev = toUpdateFields(initial)
  const payload: Record<string, unknown> = {}
  ;(Object.keys(next) as (keyof UpdateFields)[]).forEach((key) => {
    if (next[key] !== prev[key]) payload[key] = next[key]
  })
  return payload as InvoiceUpdate
}

function buildCreatePayload(values: FormValues, customerPid: string): InvoiceCreate {
  return {
    customer_pid: customerPid,
    order_pid: values.order?.pid ?? null,
    issued_on: toDate(values.issued_on),
    due_on: toDate(values.due_on),
    subtotal: toMoney(values.subtotal),
    tax: toMoney(values.tax),
    notes: orNull(values.notes),
  }
}

const money = (value: string): number => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

// Component

export default function CreateInvoiceDialog({
  action,
  currentRecord,
  currentCustomer,
  defaultCustomer,
  open,
  onClose,
  onSuccess,
}: CreateInvoiceDialogProps) {
  const { fullScreen, autoFullScreen, manualFullScreen, toggleFullScreen, enqueueSnackbar } =
    useDialogSetup()

  const { mutateAsync: createInvoice, isPending: isCreating } = useCreateRow<
    InvoiceProps,
    InvoiceCreate
  >({
    path: API_ENDPOINTS.invoices.one,
    object: OBJECT_LABELS.INVOICE,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const { mutateAsync: editInvoice, isPending: isEditing } = useEditRow<
    InvoiceProps,
    InvoiceUpdate
  >({
    path: API_ENDPOINTS.invoices.one,
    object: OBJECT_LABELS.INVOICE,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const isSaving = isCreating || isEditing
  const isEdit = action === 'edit'
  const record = currentRecord?.original
  const amountsLocked = isEdit && record !== undefined && !canEditAmounts(record)

  const initialValues = useMemo(
    () => getInitialValues(record, isEdit ? currentCustomer : defaultCustomer),
    [record, currentCustomer, defaultCustomer, isEdit]
  )

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        if (isEdit && record) {
          const payload = buildUpdatePayload(values, initialValues)
          if (Object.keys(payload).length > 0) {
            await editInvoice({ pid: record.pid, payload })
          }
        } else if (values.customer) {
          await createInvoice(buildCreatePayload(values, values.customer.pid))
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
  const order = formik.values.order

  const { orders: uninvoicedOrders, isLoading: ordersLoading } = useUninvoicedOrders({
    customerPid: customer?.pid,
    enabled: open && !isEdit,
  })

  const handleCustomerChange = (selected: CustomerProps | null) => {
    void formik.setValues({ ...formik.values, customer: selected, order: null }, true)
  }

  // Picking an order bills it the way completing it would have: delivered gallons at
  // the posted price with surcharges, issued on the delivery date.
  const handleOrderChange = (selected: DeliveryOrderProps | null) => {
    if (!selected) {
      void formik.setFieldValue('order', null, true)
      return
    }
    void formik.setValues(
      {
        ...formik.values,
        order: selected,
        subtotal: orderSubtotal(selected, customer).toFixed(2),
        issued_on: selected.delivered_at ? dayjs(selected.delivered_at) : formik.values.issued_on,
      },
      true
    )
  }

  const orderHelper = order
    ? `${formatGallons(order.delivered_gallons ?? order.requested_gallons)} at ${formatPricePerGallon(unitPrice(order, customer))}`
    : customer
      ? 'Optional. Bill a completed delivery'
      : 'Choose a customer first'

  const fieldError = (name: keyof FormValues) =>
    Boolean(formik.touched[name] && formik.errors[name])
  const helper = (name: keyof FormValues, text?: string) =>
    getFieldHelperText(Boolean(formik.touched[name]), formik.errors[name] as string, text)

  const total = money(formik.values.subtotal) + money(formik.values.tax)
  const terms = formik.values.customer?.payment_terms_days

  const moneyField = (name: 'subtotal' | 'tax', label: string, required: boolean, hint: string) => (
    <TextField
      id={`invoice-${name}`}
      name={name}
      label={label}
      fullWidth
      required={required}
      disabled={amountsLocked}
      value={formik.values[name]}
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      error={fieldError(name)}
      helperText={amountsLocked ? DISABLED_MESSAGES.INVOICE_HAS_PAYMENTS : helper(name, hint)}
      autoComplete='off'
      slotProps={{
        htmlInput: { 'aria-label': label, 'inputMode': 'decimal' },
        input: { startAdornment: <InputAdornment position='start'>$</InputAdornment> },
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
      data-testid='invoices-create-dialog'
    >
      <DialogTitleWithExpand
        autoFullScreen={autoFullScreen}
        manualFullScreen={manualFullScreen}
        onToggleFullScreen={toggleFullScreen}
      >
        {isEdit
          ? `Edit ${OBJECT_LABELS.INVOICE} ${record?.invoice_number ?? ''}`
          : `Create ${OBJECT_LABELS.INVOICE}`}
      </DialogTitleWithExpand>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <CustomerAutocomplete
              id='invoice-customer'
              value={formik.values.customer}
              onChange={handleCustomerChange}
              onBlur={() => void formik.setFieldTouched('customer', true)}
              required
              disabled={isEdit}
              autoFocus={!isEdit && !defaultCustomer}
              error={fieldError('customer')}
              helperText={
                isEdit ? immutableFieldNote('Customer') : helper('customer', 'The account billed')
              }
            />
          </Grid>
          {isEdit ? null : (
            <Grid size={{ xs: 12, md: 6 }}>
              <DeliveryOrderAutocomplete
                id='invoice-order'
                value={order}
                onChange={handleOrderChange}
                onBlur={() => void formik.setFieldTouched('order', true)}
                options={uninvoicedOrders}
                isLoading={ordersLoading}
                disabled={!customer}
                helperText={orderHelper}
              />
            </Grid>
          )}
          <Grid size={{ xs: 6, md: isEdit ? 3 : 6 }}>
            <DatePicker
              label='Issued On'
              format={DATE_DISPLAY_FORMAT}
              value={formik.values.issued_on}
              disabled={isEdit}
              onChange={(value) => void formik.setFieldValue('issued_on', value, true)}
              slotProps={{
                textField: {
                  id: 'invoice-issued_on',
                  fullWidth: true,
                  onBlur: () => void formik.setFieldTouched('issued_on', true),
                  error: fieldError('issued_on'),
                  helperText: isEdit
                    ? 'Set at creation'
                    : helper('issued_on', order ? 'Delivery date' : 'Defaults to today'),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 6, md: isEdit ? 3 : 6 }}>
            <DatePicker
              label='Due On'
              format={DATE_DISPLAY_FORMAT}
              value={formik.values.due_on}
              minDate={formik.values.issued_on ?? undefined}
              onChange={(value) => void formik.setFieldValue('due_on', value, true)}
              slotProps={{
                textField: {
                  id: 'invoice-due_on',
                  fullWidth: true,
                  onBlur: () => void formik.setFieldTouched('due_on', true),
                  error: fieldError('due_on'),
                  helperText: helper(
                    'due_on',
                    isEdit
                      ? 'Payment due date'
                      : terms !== null && terms !== undefined
                        ? `Defaults to net ${terms} days`
                        : 'Customer’s terms if blank'
                  ),
                },
                field: { clearable: !isEdit },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            {moneyField(
              'subtotal',
              'Subtotal',
              true,
              order ? 'From the delivery; adjust if needed' : 'Amount before tax'
            )}
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            {moneyField('tax', 'Tax', false, 'Sales tax, if any')}
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              id='invoice-total'
              label='Total'
              fullWidth
              disabled
              value={formatCurrency(total)}
              helperText='Subtotal plus tax'
              slotProps={{ input: { readOnly: true } }}
            />
          </Grid>

          <Grid size={12}>
            <TextField
              id='invoice-notes'
              name='notes'
              label='Notes'
              fullWidth
              multiline
              rows={3}
              value={formik.values.notes}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('notes')}
              helperText={helper('notes', 'Printed on the invoice')}
              autoComplete='off'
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
