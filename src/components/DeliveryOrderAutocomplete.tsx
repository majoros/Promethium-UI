import { Autocomplete, CircularProgress, Stack, TextField, Typography } from '@mui/material'

import type { DeliveryOrderProps } from '@/pages/delivery-orders/types'
import { formatDate, formatGallons } from '@/utils/formatting'

// Pick one of a customer's delivered-but-uninvoiced orders in a form (raising an
// invoice by hand). The caller supplies the options; see useUninvoicedOrders.

interface DeliveryOrderAutocompleteProps {
  readonly value: DeliveryOrderProps | null
  readonly onChange: (order: DeliveryOrderProps | null) => void
  readonly onBlur?: () => void
  readonly options: DeliveryOrderProps[]
  readonly isLoading?: boolean
  readonly label?: string
  readonly disabled?: boolean
  readonly error?: boolean
  readonly helperText?: string
  readonly noOptionsText?: string
  readonly id?: string
}

export default function DeliveryOrderAutocomplete({
  value,
  onChange,
  onBlur,
  options,
  isLoading = false,
  label = 'Delivery Order',
  disabled = false,
  error = false,
  helperText,
  noOptionsText = 'No uninvoiced deliveries',
  id = 'delivery-order-autocomplete',
}: DeliveryOrderAutocompleteProps) {
  return (
    <Autocomplete<DeliveryOrderProps>
      id={id}
      options={options}
      value={value}
      onChange={(_, selected) => onChange(selected)}
      onBlur={onBlur}
      disabled={disabled}
      loading={isLoading}
      noOptionsText={noOptionsText}
      getOptionLabel={(order) => order.order_number}
      isOptionEqualToValue={(option, selected) => option.pid === selected.pid}
      renderOption={(props, order) => {
        const { key, ...rest } = props as typeof props & { key: string }
        return (
          <li key={key} {...rest}>
            <Stack direction='row' spacing={2} sx={{ width: '100%', minWidth: 0 }}>
              <Stack sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant='body2' noWrap>
                  {order.order_number}
                </Typography>
                <Typography variant='caption' color='text.secondary' noWrap>
                  Delivered {formatDate(order.delivered_at)}
                  {order.tank ? ` · ${order.tank.label}` : ''}
                </Typography>
              </Stack>
              <Typography variant='body2' sx={{ whiteSpace: 'nowrap' }}>
                {formatGallons(order.delivered_gallons ?? order.requested_gallons)}
              </Typography>
            </Stack>
          </li>
        )
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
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
