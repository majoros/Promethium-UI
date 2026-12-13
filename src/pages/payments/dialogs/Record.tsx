import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  Grid,
  InputAdornment,
  MenuItem,
  TextField,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { useFormik } from 'formik'
import { useMemo } from 'react'

import { CancelButton, SaveButton } from '@/components/Button'
import { DialogTitleWithExpand } from '@/components/dialogs/DialogTitleWithExpand'
import InvoiceAutocomplete from '@/components/InvoiceAutocomplete'
import { API_ENDPOINTS } from '@/config/api'
import type { PaymentMethod } from '@/config/constants'
import { OBJECT_LABELS, PAYMENT_METHOD_LABELS, PaymentMethods } from '@/config/constants'
import { DATE_DISPLAY_FORMAT } from '@/config/ui'
import { useDialogSetup } from '@/hooks/useDialogSetup'
import { useCreateRow, useEditRow } from '@/hooks/useTableActions'
import type { CustomerProps } from '@/pages/customers/types'
import { balanceDue } from '@/pages/invoices/helpers'
import type { InvoiceProps } from '@/pages/invoices/types'
import type { Pid } from '@/types'
import { customerDisplayName, formatCurrency } from '@/utils/formatting'
import type { Dayjs } from '@/utils/utils'
import {
  dayjs,
  getFieldHelperText,
  immutableFieldNote,
  submitFormWithValidation,
} from '@/utils/utils'
import { Yup, yup } from '@/utils/validation'

import type { PaymentCreate, PaymentProps, PaymentUpdate } from '../types'

// Record a payment against an open invoice, or edit one already on file. Used from
// the payments table (the invoice is picked) and from an invoice's row (the invoice
// is fixed). The server refreshes the invoice status after each change.

// Types

interface FormValues {
  invoice: InvoiceProps | null
  /** Decimals stay as text while editing; the API accepts the string. */
  amount: string
  method: PaymentMethod
  paid_on: Dayjs | null
  reference: string
  notes: string
}

interface RecordPaymentDialogProps {
  readonly action: 'create' | 'edit'
  readonly currentRecord?: PaymentProps
  /** The invoice being paid: fixed when opened from an invoice, or the resolved invoice of the payment being edited. */
  readonly invoice?: InvoiceProps
  readonly customersByPid: Map<Pid, CustomerProps>
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

// Validation

const validationSchema = Yup.object({
  invoice: Yup.object().nullable().required('Invoice is required'),
  amount: yup.positiveMoney,
  method: Yup.string().oneOf(Object.values(PaymentMethods)).required('Method is required'),
  paid_on: Yup.mixed<Dayjs>()
    .nullable()
    .required('Payment date is required')
    .test('valid-date', 'Enter a valid date', (value) => !value || value.isValid())
    .test(
      'not-future',
      'Payment date cannot be in the future',
      (value) => !value || !value.isValid() || !value.isAfter(dayjs(), 'day')
    ),
  reference: Yup.string().trim().max(64, 'Reference is too long'),
  notes: yup.notes,
})

// Helpers

function getInitialValues(record?: PaymentProps, invoice?: InvoiceProps): FormValues {
  if (!record) {
    const balance = invoice ? balanceDue(invoice) : 0
    return {
      invoice: invoice ?? null,
      amount: balance > 0 ? balance.toFixed(2) : '',
      method: PaymentMethods.CHECK,
      paid_on: dayjs(),
      reference: '',
      notes: '',
    }
  }
  return {
    invoice: invoice ?? null,
    amount: record.amount,
    method: record.method,
    paid_on: record.paid_on ? dayjs(record.paid_on) : null,
    reference: record.reference ?? '',
    notes: record.notes ?? '',
  }
}

const orNull = (value: string): string | null => (value.trim() === '' ? null : value.trim())

type UpdateFields = Required<PaymentUpdate>

function toUpdateFields(values: FormValues): UpdateFields {
  return {
    amount: Number(values.amount).toFixed(2),
    method: values.method,
    paid_on:
      values.paid_on && values.paid_on.isValid() ? values.paid_on.format('YYYY-MM-DD') : null,
    reference: orNull(values.reference),
    notes: orNull(values.notes),
  }
}

/** Only the fields that changed. */
function buildUpdatePayload(values: FormValues, initial: FormValues): PaymentUpdate {
  const next = toUpdateFields(values)
  const prev = toUpdateFields(initial)
  const payload: Record<string, unknown> = {}
  ;(Object.keys(next) as (keyof UpdateFields)[]).forEach((key) => {
    if (next[key] !== prev[key]) payload[key] = next[key]
  })
  return payload as PaymentUpdate
}

function buildCreatePayload(values: FormValues, invoicePid: string): PaymentCreate {
  const fields = toUpdateFields(values)
  return {
    invoice_pid: invoicePid,
    amount: fields.amount!,
    method: fields.method!,
    paid_on: fields.paid_on,
    reference: fields.reference,
    notes: fields.notes,
  }
}

// Component

export default function RecordPaymentDialog({
  action,
  currentRecord,
  invoice: fixedInvoice,
  customersByPid,
  open,
  onClose,
  onSuccess,
}: RecordPaymentDialogProps) {
  const { fullScreen, autoFullScreen, manualFullScreen, toggleFullScreen, enqueueSnackbar } =
    useDialogSetup()

  const { mutateAsync: createPayment, isPending: isCreating } = useCreateRow<
    PaymentProps,
    PaymentCreate
  >({
    path: API_ENDPOINTS.payments.one,
    object: OBJECT_LABELS.PAYMENT,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const { mutateAsync: editPayment, isPending: isEditing } = useEditRow<
    PaymentProps,
    PaymentUpdate
  >({
    path: API_ENDPOINTS.payments.one,
    object: OBJECT_LABELS.PAYMENT,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const isSaving = isCreating || isEditing
  const isEdit = action === 'edit'
  const invoiceLocked = isEdit || fixedInvoice !== undefined

  const initialValues = useMemo(
    () => getInitialValues(isEdit ? currentRecord : undefined, fixedInvoice),
    [currentRecord, fixedInvoice, isEdit]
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
            await editPayment({ pid: currentRecord.pid, payload })
          }
        } else if (values.invoice) {
          await createPayment(buildCreatePayload(values, values.invoice.pid))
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

  const invoice = formik.values.invoice
  const customer = invoice ? customersByPid.get(invoice.customer_pid) : undefined

  // What can still be applied: the invoice balance, plus this payment's own amount on edit.
  const maxAmount =
    invoice === null
      ? null
      : balanceDue(invoice) + (isEdit && currentRecord ? Number(currentRecord.amount) : 0)
  const amount = Number(formik.values.amount)
  const exceeds = maxAmount !== null && Number.isFinite(amount) && amount > maxAmount + 0.004

  const handleInvoiceChange = (selected: InvoiceProps | null) => {
    const balance = selected ? balanceDue(selected) : 0
    void formik.setValues({
      ...formik.values,
      invoice: selected,
      // Paying in full is the common case; prefill it.
      amount: selected && balance > 0 ? balance.toFixed(2) : formik.values.amount,
    })
  }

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
      fullScreen={fullScreen}
      disableRestoreFocus
      data-testid='payments-record-dialog'
    >
      <DialogTitleWithExpand
        autoFullScreen={autoFullScreen}
        manualFullScreen={manualFullScreen}
        onToggleFullScreen={toggleFullScreen}
      >
        {isEdit ? `Edit ${OBJECT_LABELS.PAYMENT}` : `Record ${OBJECT_LABELS.PAYMENT}`}
      </DialogTitleWithExpand>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={12}>
            {invoiceLocked ? (
              <TextField
                id='payment-invoice'
                label='Invoice'
                fullWidth
                disabled
                value={invoice ? invoice.invoice_number : (currentRecord?.invoice_pid ?? '')}
                helperText={immutableFieldNote('Invoice')}
              />
            ) : (
              <InvoiceAutocomplete
                id='payment-invoice'
                value={invoice}
                onChange={handleInvoiceChange}
                onBlur={() => void formik.setFieldTouched('invoice', true)}
                customersByPid={customersByPid}
                required
                autoFocus
                enabled={open}
                error={fieldError('invoice')}
                helperText={helper('invoice', 'Open and partially paid invoices')}
              />
            )}
          </Grid>
          {invoice ? (
            <Grid size={12}>
              <Alert severity='info'>
                {customerDisplayName(customer)} · {formatCurrency(invoice.total)} invoiced,{' '}
                {formatCurrency(balanceDue(invoice))} outstanding
              </Alert>
            </Grid>
          ) : null}

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              id='payment-amount'
              name='amount'
              label='Amount'
              fullWidth
              required
              autoFocus={invoiceLocked}
              value={formik.values.amount}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('amount') || exceeds}
              helperText={
                exceeds
                  ? `Cannot exceed the ${formatCurrency(maxAmount)} outstanding`
                  : helper('amount', 'Amount received')
              }
              autoComplete='off'
              slotProps={{
                htmlInput: { 'aria-label': 'Amount', 'inputMode': 'decimal' },
                input: { startAdornment: <InputAdornment position='start'>$</InputAdornment> },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              id='payment-method'
              name='method'
              select
              label='Method'
              fullWidth
              required
              value={formik.values.method}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('method')}
              helperText={helper('method', 'How the payment was made')}
            >
              {Object.values(PaymentMethods).map((method) => (
                <MenuItem key={method} value={method}>
                  {PAYMENT_METHOD_LABELS[method]}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DatePicker
              label='Paid On'
              format={DATE_DISPLAY_FORMAT}
              value={formik.values.paid_on}
              disableFuture
              onChange={(value) => void formik.setFieldValue('paid_on', value, true)}
              slotProps={{
                textField: {
                  id: 'payment-paid_on',
                  fullWidth: true,
                  required: true,
                  onBlur: () => void formik.setFieldTouched('paid_on', true),
                  error: fieldError('paid_on'),
                  helperText: helper('paid_on', 'Date the payment was received'),
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              id='payment-reference'
              name='reference'
              label='Reference'
              fullWidth
              value={formik.values.reference}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('reference')}
              helperText={helper('reference', 'Check number, authorization or transaction id')}
              autoComplete='off'
              slotProps={{ htmlInput: { maxLength: 64 } }}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              id='payment-notes'
              name='notes'
              label='Notes'
              fullWidth
              multiline
              rows={2}
              value={formik.values.notes}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={fieldError('notes')}
              helperText={helper('notes')}
              autoComplete='off'
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={handleClose} disabled={isSaving} />
        <SaveButton
          onClick={() => void submitFormWithValidation(formik)}
          disabled={isSaving || exceeds}
        >
          {isEdit ? 'Save' : 'Record Payment'}
        </SaveButton>
      </DialogActions>
    </Dialog>
  )
}
