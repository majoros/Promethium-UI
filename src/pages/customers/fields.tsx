import { Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'

import { EnabledStatusChip } from '@/components/Chip'
import type { ViewField } from '@/components/ViewFields'
import { CUSTOMER_TYPE_LABELS, CustomerTypes } from '@/config/constants'
import { FALLBACK_MESSAGES } from '@/config/ui'
import type { TankProps } from '@/pages/tanks/types'
import {
  formatAddress,
  formatDate,
  formatDateTime,
  formatGallons,
  personFullName,
} from '@/utils/formatting'

import type { CustomerProps } from './types'

// The read-only fields for the customer View dialog, in display order. Commercial
// account details and the customer's tanks render as titled groups.

function paymentTerms(days: number | null): string {
  if (days === null || days === undefined) return FALLBACK_MESSAGES.NOT_AVAILABLE
  return days === 0 ? 'Due on receipt' : `Net ${days} days`
}

function renderTankSummary(tank: TankProps): ReactNode {
  return (
    <Stack spacing={0.25}>
      <Stack direction='row' spacing={1} alignItems='center'>
        <Typography variant='body2'>{formatAddress(tank)}</Typography>
        {!tank.enabled ? <EnabledStatusChip enabled={false} /> : null}
      </Stack>
      <Typography variant='caption' color='text.secondary'>
        {formatGallons(tank.capacity_gallons)} capacity
        {tank.last_delivery_on ? ` · last delivery ${formatDate(tank.last_delivery_on)}` : ''}
      </Typography>
      {tank.delivery_instructions ? (
        <Typography variant='caption' color='text.secondary'>
          {tank.delivery_instructions}
        </Typography>
      ) : null}
    </Stack>
  )
}

export function getCustomerFields(data: CustomerProps): ViewField[] {
  const isCommercial = data.customer_type === CustomerTypes.COMMERCIAL
  const tanks = data.tanks ?? []

  const fields: ViewField[] = [
    { label: isCommercial ? 'Primary Contact' : 'Name', value: personFullName(data) },
    { label: 'Type', value: CUSTOMER_TYPE_LABELS[data.customer_type] },
    { label: 'Email', value: data.email },
    { label: 'Phone', value: data.phone },
    { label: 'Billing Address', value: formatAddress(data), size: { xs: 12, sm: 12 } },
    { label: 'Notes', value: data.notes, size: { xs: 12, sm: 12 } },
    { label: 'Enabled', value: data.enabled, type: 'boolean' },
    { label: 'ID', value: data.pid },
    { label: 'Created', value: formatDateTime(data.created_at) },
    { label: 'Updated', value: formatDateTime(data.updated_at) },
  ]

  if (isCommercial) {
    fields.push({
      label: 'Commercial Account',
      value: null,
      children: [
        { label: 'Business Name', value: data.business_name },
        { label: 'Tax ID', value: data.tax_id },
        { label: 'Payment Terms', value: paymentTerms(data.payment_terms_days) },
        { label: 'PO Required', value: data.purchase_order_required, type: 'boolean' },
      ],
    })
  }

  fields.push({
    label: `Tanks (${tanks.length})`,
    value: tanks.length === 0 ? FALLBACK_MESSAGES.NONE : null,
    size: { xs: 12, sm: 12 },
    children: tanks.map((tank) => ({
      label: tank.label,
      value: renderTankSummary(tank),
      type: 'custom',
      size: { xs: 12, sm: 6 },
    })),
  })

  return fields
}
