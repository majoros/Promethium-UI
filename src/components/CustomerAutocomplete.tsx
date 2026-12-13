import { Autocomplete, CircularProgress, Stack, TextField, Typography } from '@mui/material'

import { useCustomerOptions } from '@/pages/customers/hooks'
import type { CustomerProps } from '@/pages/customers/types'
import { customerDisplayName, formatAddress, personFullName } from '@/utils/formatting'

// Pick a customer in a form. Options come from useCustomerOptions and are filtered
// client-side by business name, contact name, town or email as the user types.

interface CustomerAutocompleteProps {
  readonly value: CustomerProps | null
  readonly onChange: (customer: CustomerProps | null) => void
  readonly onBlur?: () => void
  readonly label?: string
  readonly required?: boolean
  readonly disabled?: boolean
  readonly autoFocus?: boolean
  readonly error?: boolean
  readonly helperText?: string
  /** Hide disabled customers; the current value is always shown. */
  readonly enabledOnly?: boolean
  readonly id?: string
}

const optionSearchText = (customer: CustomerProps) =>
  [
    customer.business_name,
    personFullName(customer),
    customer.town,
    customer.email,
    customer.postal_code,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

export default function CustomerAutocomplete({
  value,
  onChange,
  onBlur,
  label = 'Customer',
  required = false,
  disabled = false,
  autoFocus = false,
  error = false,
  helperText,
  enabledOnly = true,
  id = 'customer-autocomplete',
}: CustomerAutocompleteProps) {
  const { customers, isLoading } = useCustomerOptions()

  const options = customers.filter(
    (customer) => !enabledOnly || customer.enabled || customer.pid === value?.pid
  )
  // The selected customer may be outside the loaded page (an edit of an old record).
  if (value && !options.some((customer) => customer.pid === value.pid)) options.unshift(value)

  return (
    <Autocomplete<CustomerProps>
      id={id}
      options={options}
      value={value}
      onChange={(_, selected) => onChange(selected)}
      onBlur={onBlur}
      disabled={disabled}
      loading={isLoading}
      getOptionLabel={(customer) => customerDisplayName(customer)}
      isOptionEqualToValue={(option, selected) => option.pid === selected.pid}
      filterOptions={(opts, state) => {
        const term = state.inputValue.trim().toLowerCase()
        return term ? opts.filter((customer) => optionSearchText(customer).includes(term)) : opts
      }}
      renderOption={(props, customer) => {
        const { key, ...rest } = props as typeof props & { key: string }
        const isBusiness = Boolean(customer.business_name)
        return (
          <li key={key} {...rest}>
            <Stack sx={{ minWidth: 0 }}>
              <Typography variant='body2' noWrap>
                {customerDisplayName(customer)}
                {!customer.enabled ? ' (disabled)' : ''}
              </Typography>
              <Typography variant='caption' color='text.secondary' noWrap>
                {isBusiness ? `${personFullName(customer)} · ` : ''}
                {formatAddress(customer)}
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
