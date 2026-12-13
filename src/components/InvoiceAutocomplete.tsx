import { Autocomplete, CircularProgress, Stack, TextField, Typography } from '@mui/material'

import type { CustomerProps } from '@/pages/customers/types'
import { balanceDue } from '@/pages/invoices/helpers'
import { useInvoiceOptions } from '@/pages/invoices/hooks'
import type { InvoiceProps } from '@/pages/invoices/types'
import type { Pid } from '@/types'
import { customerDisplayName, formatCurrency, formatDate } from '@/utils/formatting'

// Pick an open invoice in a form (recording a payment). Options come from the
// non-paginated open-invoices endpoint and are filtered client-side by invoice number
// or customer name as the user types.

interface InvoiceAutocompleteProps {
  readonly value: InvoiceProps | null
  readonly onChange: (invoice: InvoiceProps | null) => void
  readonly onBlur?: () => void
  /** Resolves customer names for the option labels. */
  readonly customersByPid: Map<Pid, CustomerProps>
  readonly label?: string
  readonly required?: boolean
  readonly disabled?: boolean
  readonly autoFocus?: boolean
  readonly error?: boolean
  readonly helperText?: string
  readonly enabled?: boolean
  readonly id?: string
}

export default function InvoiceAutocomplete({
  value,
  onChange,
  onBlur,
  customersByPid,
  label = 'Invoice',
  required = false,
  disabled = false,
  autoFocus = false,
  error = false,
  helperText,
  enabled = true,
  id = 'invoice-autocomplete',
}: InvoiceAutocompleteProps) {
  const { invoices, isLoading } = useInvoiceOptions({ openOnly: true, enabled })

  const options = [...invoices]
  // The selected invoice may have just been paid off (an edit of an old payment).
  if (value && !options.some((invoice) => invoice.pid === value.pid)) options.unshift(value)

  const customerName = (invoice: InvoiceProps) =>
    customerDisplayName(customersByPid.get(invoice.customer_pid), '')

  const searchText = (invoice: InvoiceProps) =>
    `${invoice.invoice_number} ${customerName(invoice)}`.toLowerCase()

  return (
    <Autocomplete<InvoiceProps>
      id={id}
      options={options}
      value={value}
      onChange={(_, selected) => onChange(selected)}
      onBlur={onBlur}
      disabled={disabled}
      loading={isLoading}
      getOptionLabel={(invoice) => invoice.invoice_number}
      isOptionEqualToValue={(option, selected) => option.pid === selected.pid}
      filterOptions={(opts, state) => {
        const term = state.inputValue.trim().toLowerCase()
        return term ? opts.filter((invoice) => searchText(invoice).includes(term)) : opts
      }}
      renderOption={(props, invoice) => {
        const { key, ...rest } = props as typeof props & { key: string }
        return (
          <li key={key} {...rest}>
            <Stack direction='row' spacing={2} sx={{ width: '100%', minWidth: 0 }}>
              <Stack sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant='body2' noWrap>
                  {invoice.invoice_number}
                </Typography>
                <Typography variant='caption' color='text.secondary' noWrap>
                  {customerName(invoice) || invoice.customer_pid} · due {formatDate(invoice.due_on)}
                </Typography>
              </Stack>
              <Typography variant='body2' sx={{ whiteSpace: 'nowrap' }}>
                {formatCurrency(balanceDue(invoice))} due
              </Typography>
            </Stack>
          </li>
        )
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          required={required}
          autoFocus={autoFocus}
          error={error}
          helperText={helperText}
          slotProps={{
            input: {
              ...params.InputProps,
              endAdornment: (
                <>
                  {isLoading ? <CircularProgress color='inherit' size={18} /> : null}
                  {params.InputProps.endAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  )
}
